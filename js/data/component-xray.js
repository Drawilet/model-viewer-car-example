/**
 * Exterior materials — meshes using these are hidden during x-ray
 * (unless they are the highlighted part).
 */
export const SHELL_MATERIALS = new Set([
  'Car Paint',
  'Glass',
  'Black Glass',
  'Glass headlights',
  'Glass Taillight',
  'GlassRunninglight',
  'heaxagon glass',
  'Translucent_Glass',
  'Translucent_Glass.001',
  'Glass_wavey',
  'Chrome',
  'chrome.001',
  'Black Glossy',
  'Plastic.001',
  'Plastic',
  'PaletteMaterial001',
  'Metal Black Rough',
  'rubber',
]);

/**
 * @typedef {{ highlight: string[], highlightMeshes?: string[] }} XRayRule
 */

/**
 * @param {string[]} highlightMats
 * @param {string[]} [highlightMeshes]
 * @returns {XRayRule}
 */
function hl(highlightMats, highlightMeshes = []) {
  return { highlight: highlightMats, highlightMeshes };
}

/** @type {Record<number, XRayRule>} */
export const COMPONENT_XRAY = {
  1: hl(['Shell', 'DoorPanelFront', 'DoorPanelRear']),
  2: hl(['Dashboard', 'Speedometer', 'infotainmentScreen']),
  3: hl(['DoorPanelFront', 'DoorPanelRear', 'Plastic', 'Plastic.001']),
  4: hl(['Rims.001', 'Tire.001'], ['Rim FL', 'Rim FR', 'Rim RL', 'Rim RR', 'Tire FL', 'Tire FR', 'Tire RL', 'Tire RR']),
  5: hl(['Car Paint', 'PaletteMaterial001'], ['Hood', 'Body Frame']),
  6: hl(['Car Paint', 'PaletteMaterial001'], ['Hood', 'Body Frame', 'Underbody']),
  7: hl(['Front Seat', 'Rear Seats'], ['Driver Seat', 'Passenger Seat', 'Rear Seats']),
  8: hl(['CenterConsole', 'Shell'], ['CenterConsole', 'Shifterknob', 'Floor']),
  9: hl(['disc.001', 'caliper'], ['Brake Disc FL', 'Brake Disc FR', 'Brake Disc RL', 'Brake Disc RR', 'Caliper FL', 'Caliper FR', 'Caliper RL', 'Caliper RR']),
  10: hl(
    ['Taillight', 'Headlight Insides', 'GlassRunninglight', 'heaxagon glass', 'Glass headlights', 'Glass Taillight'],
    ['Chrome Frame Taillight', 'Chrome trim Headlight', 'Glass Runninglight', 'Glass Headlight', 'Taillight glass']
  ),
  11: hl(['Car Paint', 'Chrome', 'chrome.001', 'PaletteMaterial001'], ['Body Frame', 'Bumper Front', 'Bumper Rear']),
  12: hl(['Dashboard', 'CenterConsole'], ['Dashboard', 'CenterConsole', 'Knobs', 'Stalks']),
  13: hl(['Steeringwheel'], ['SteeringWheel', 'SteeringWheel Emblem']),
  14: hl(['Car Paint', 'Black Glossy'], ['Hood', 'Underbody']),
  15: hl(['Shell', 'Front Seat'], ['SeatBelts Front', 'SeatBelts Rear']),
  16: hl([], ['Dashboard', 'SpeedoScreen', 'Knobs', 'Vents', 'Glovebox Handle']),
  17: hl(['infotainmentScreen'], ['InfoTainment Screen']),
  18: hl(['Steeringwheel'], ['SteeringWheel', 'SteeringWheel Emblem', 'SteeringColumn']),
};
