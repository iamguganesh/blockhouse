// One dedicated commuter bay on the street side of a residential estate.
export function homeDrive(o) {
  if (!o.terrace && o.type === "flat" && o.lotD >= 5 && o.lotW >= (o.roomsPerFloor ? 5 : 3))
    return o.roomsPerFloor ? 0.87 : o.lotW / 2 - 0.69;
}
