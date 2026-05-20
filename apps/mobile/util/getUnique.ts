export default function getUnique(
  array: any[],
  getter: (row: any) => any,
): any[] {
  let results = array
    .map((row) => getter(row))
    .filter((value, i, array) => array.indexOf(value) == i);
  return results;
}
