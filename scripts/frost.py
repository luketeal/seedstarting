#!/usr/bin/env python3
"""Builds js/frost/*.json: the nearest NOAA stations and their last freeze dates for each ZIP code.

Usage: scripts/frost.py <folder of station CSVs> <Census ZCTA gazetteer .txt> [output folder]

Stations: https://www.ncei.noaa.gov/data/normals-annualseasonal/1991-2020/archive/ (unpack the .tar.gz)
ZIP codes: https://www2.census.gov/geo/docs/maps-data/data/gazetteer/2024_Gazetteer/2024_Gaz_zcta_national.zip
"""
import csv, glob, json, math, os, re, sys
from collections import defaultdict
from multiprocessing import Pool

AVG, SAFE = 'ANN-TMIN-PRBLST-T32FP50', 'ANN-TMIN-PRBLST-T32FP10'
NEAREST, MAX_MILES = 3, 50
WORDS = {'Ap': 'Airport', 'Intl': 'International', 'Rgnl': 'Regional', 'Muni': 'Municipal', 'Co': 'County', 'Fld': 'Field', 'Univ': 'University', 'Stn': 'Station', 'Mem': 'Memorial', 'Afb': 'AFB', 'Nwr': 'NWR', 'Wfo': 'WFO', 'Wwtp': 'WWTP', 'Wtp': 'WTP', 'Stp': 'STP', 'Np': 'NP', 'Np.': 'NP'}

def nice(name):
    place, _, state = re.sub(r' US$', '', name).rpartition(', ')
    place = re.sub(r"[A-Za-z']+", lambda m: m[0].capitalize(), place)
    place = ' '.join(WORDS.get(w, w) for w in place.split())
    # "2 N" means 2 miles north of the place.
    place = re.sub(r' (\d*\.?\d+) ?([NSEW][nsew]{0,2})$', lambda m: f' ({m[1]} mi {m[2].upper()})', place)
    return f'{place}, {state}'

def read(path):
    with open(path, encoding='latin-1') as f:
        r = next(csv.DictReader(f))
    dates = [(r.get(k) or '').strip() for k in (AVG, SAFE)]
    # E is estimated from other stations, not measured there.
    if not all(re.fullmatch(r'\d\d/\d\d', d) for d in dates) or r['comp_flag_' + AVG].strip() == 'E':
        return None
    feet = round(float(r['ELEVATION']) * 3.28084)
    return float(r['LATITUDE']), float(r['LONGITUDE']), [nice(r['NAME']), feet if feet > -1000 else None, *(d.replace('/', '-') for d in dates)]

def miles(a, b, c, d):
    a, b, c, d = map(math.radians, (a, b, c, d))
    return 7917.5 * math.asin(math.sqrt(math.sin((c - a) / 2) ** 2 + math.cos(a) * math.cos(c) * math.sin((d - b) / 2) ** 2))

def main(folder, gazetteer, out):
    with Pool(4) as pool:
        stations = [s for s in pool.map(read, sorted(glob.glob(folder + '/**/*.csv', recursive=True)), chunksize=100) if s]
    grid = defaultdict(list)
    for s in stations:
        grid[int(s[0] // 1), int(s[1] // 1)].append(s)
    files, none, far = defaultdict(lambda: ([], {}, {})), [], []
    with open(gazetteer) as f:
        next(f)
        for line in f:
            c = line.split()
            zip_, lat, lon = c[0], float(c[-2]), float(c[-1])
            x, y = int(lat // 1), int(lon // 1)
            near = [s for i in range(x - 1, x + 2) for j in range(y - 2, y + 3) for s in grid.get((i, j), ())]
            found = sorted(((miles(lat, lon, s[0], s[1]), s[2]) for s in near), key=lambda t: t[0])[:NEAREST]
            found = [(d, s) for d, s in found if d <= MAX_MILES]
            names, index, zips = files[zip_[:2]]
            row = []
            for d, s in found:
                key = json.dumps(s)
                if key not in index:
                    index[key] = len(names)
                    names.append(s)
                row += [index[key], round(d)]
            zips[zip_] = row
            (far if found else none).append(found[0][0] if found else zip_)
    os.makedirs(out, exist_ok=True)
    for prefix, (names, _, zips) in files.items():
        with open(f'{out}/{prefix}.json', 'w') as f:
            json.dump({'stations': names, 'zips': zips}, f, separators=(',', ':'), ensure_ascii=False)
    far.sort()
    print(f'{len(stations)} stations, {len(far) + len(none)} ZIP codes in {len(files)} files, {len(none)} with none within {MAX_MILES} miles')
    print('miles to nearest: median %.0f, 90%% within %.0f, 99%% within %.0f' % tuple(far[int(len(far) * q)] for q in (.5, .9, .99)))
    print('none:', sorted({z[:3] for z in none}))

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else 'js/frost')
