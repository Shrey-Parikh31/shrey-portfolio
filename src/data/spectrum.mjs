// COMSOL sweep exported to photonics-inverse-design/data/comsol_data.txt: scattering cross section at every nanometre from 700 to 900, in hundreds of nm².
export const COMSOL = [
  244,250,256,262,269,275,281,288,294,301,308,315,322,329,336,344,352,360,368,377,385,394,403,413,
  422,432,442,452,462,473,484,495,506,518,530,542,554,567,580,593,607,621,635,649,664,679,694,709,
  725,741,758,774,791,808,826,843,861,878,896,913,931,949,967,986,1004,1022,1040,1059,1077,1095,1113,1131,
  1149,1167,1184,1202,1219,1235,1252,1268,1283,1298,1312,1326,1340,1352,1364,1376,1386,1396,1405,1413,1421,1427,1433,1438,
  1442,1445,1447,1448,1449,1448,1447,1444,1441,1437,1432,1427,1420,1413,1405,1397,1387,1378,1367,1356,1345,1332,1320,1307,
  1294,1280,1267,1253,1240,1226,1211,1197,1182,1167,1153,1138,1123,1108,1093,1077,1062,1047,1032,1017,1003,988,973,959,
  944,930,916,902,888,874,861,847,834,821,808,796,783,771,759,747,735,724,712,701,690,679,669,658,
  648,638,628,619,609,600,591,581,573,564,555,547,539,531,523,515,507,500,492,485,478,471,464,458,
  451,445,439,433,427,421,415,410,404,
];
export const FROM = 700, PEAK = Math.max(...COMSOL);

// The analytical curve in validation/Final_Validation_Poster.m: a Lorentzian on the 800 nm design target, given COMSOL's height so the shapes can be compared.
export const GAMMA = 45.2;
const TARGET = 800;
export const model = (nm, gamma = GAMMA) => PEAK * gamma ** 2 / ((nm - TARGET) ** 2 + gamma ** 2);

/** Where a curve falls to half its height on either side. Quality factor is the peak's wavelength over this width. */
export function half(at, top) {
  const edge = (step) => {
    let nm = top;
    while (at(nm + step) > PEAK / 2) nm += step;
    return nm + step * (at(nm) - PEAK / 2) / (at(nm) - at(nm + step));
  };
  const left = edge(-1), right = edge(1);
  return { left, right, q: top / (right - left) };
}
export const comsol = (nm) => COMSOL[nm - FROM];
