/**
 * The texts of « Vérifier mon aménagement » (CHECK-01, DEC-418), in English, in the shape of the French ones.
 */
import type { LayoutCheckMessages } from './layout-check.fr';

export const layoutCheckMessages: LayoutCheckMessages = {
  title: 'Check my conversion',
  metaTitle: 'Check my car conversion',
  description:
    'Bed, storage, weight, air, heating, electricity: answer a few questions and see what to correct in your converted car.',
  intro:
    'One question at a time, about your converted car. At the end, you see what to correct, what to check and what is already well done.',
  shortNotice: "This result is a help: the manufacturer's manual and the law always prevail.",
  notice:
    "This result is a help, based on your answers. It replaces neither the manufacturer's manual nor the law, and it binds neither the police, nor the vehicle inspection centre, nor your insurer. If in doubt, ask them before you leave.",
  memory: 'Your answers stay in this browser: the site never receives them.',
  car: 'Does your car have any of these? If not, start straight away.',
  start: 'Start',
  position: (rank, count) => `Question ${rank} of ${count}`,
  severalChoices: 'You can choose several answers',
  previous: 'Previous',
  next: 'Next',
  later: 'Continue, I will correct it later',
  lesson: 'Read the lesson',
  severities: { danger: 'Danger', important: 'Important', notice: 'Good to know' },
  insteadLabel: 'Instead:',
  resultTitle: 'Your result',
  answeredOn: date => `Based on your answers of ${date}.`,
  toFix: 'Points to correct',
  nothingToFix: 'Nothing to correct, based on your answers.',
  toCheck: 'To check',
  toCheckHelp:
    'Look at these points on your car and in its manual, then come back and answer the question.',
  done: 'Already well done',
  review: 'Go back to the question',
  gearList: 'Prepare my checklist',
  erase: 'Erase my answers',
  questions: {
    sleepers: 'Who sleeps in the car?',
    'air-for-three': 'With three or more people, how does air get in at night?',
    'bed-on-the-road': 'What happens to the bed when you drive?',
    'heavy-loads': 'What holds the heavy loads (battery, water, cool box)?',
    overhead: "What is above people's heads?",
    bench: 'The rear seat and the seat belts?',
    'front-seats': 'The front seats?',
    belts: 'On the road, does everyone have a seat and a seat belt?',
    bulkhead: 'Van: the partition behind the seats?',
    weight: 'Where is the weight?',
    view: 'At the wheel, what can you see?',
    'outside-load': 'Bike rack or outside box: what does it hide?',
    cooking: 'Where do you cook?',
    warmth: 'How do you keep warm at night?',
    air: 'At night, how is the air renewed?',
    carried: 'What do you carry inside the car?',
    power: 'Where does the electricity come from?',
    bodywork: 'The bodywork, the papers and the doors?',
  },
  choices: {
    van: 'An original partition behind the seats: it is a commercial van',
    rack: 'A bike rack or an outside box',
    unsure: "I don't know",
    'one-adult': 'One adult',
    'two-adults': 'Two adults',
    'adults-and-child': 'Adults and a child',
    'three-or-more': 'Three people or more',
    I1: 'A child alone',
    'wide-openings': 'Several openings, and wider ones',
    E9: 'The same way as with two',
    'mattress-stowed': 'Mattress or foam, put away',
    'board-stowed': 'Board, bed base or box, taken down and wedged in the boot, rear seat up',
    A1: 'Board or bed base left in place',
    A2: 'Box or bed that stays set up',
    straps: 'Straps on the lashing points',
    'nothing-heavy': 'Nothing heavy on board',
    A3: 'Elastic, bungee cords or string',
    A5: 'Nothing',
    'nothing-rigid': 'Nothing rigid',
    A4: 'A shelf, a table or a board',
    'bench-original': 'Original, in place',
    'seats-removed': 'Seats removed the way the manual allows',
    B1: 'Removed in a way the manual does not allow',
    B3: 'Furniture or bed fixed to their anchor points',
    'front-original': 'Original, with nothing in front of the airbags',
    B5: 'Seat removed',
    B7: 'Cover or equipment over an airbag',
    B9: 'Metal buckle on the headrest',
    'belt-for-all': 'Yes, child seat included',
    B10: 'No',
    I2: 'No room left for the child seat',
    'bulkhead-in-place': 'In place',
    B4: 'Removed',
    'weight-low': 'Low down, spread out, under the maximum weight on the registration document',
    C1: 'High up',
    C4: "Roof loaded beyond the manual's limit",
    C2: 'On one side only',
    C3: 'Far at the back',
    C5: 'Above the maximum weight',
    'view-clear': 'Everything',
    'view-mirrors': 'The rear is hidden, but both door mirrors are clear',
    D1: 'Tinted windscreen or front windows',
    D2: 'Rear hidden, without those mirrors',
    D3: 'Window cover that does not come off',
    D4: 'An object gets in the way of the steering wheel, the pedals or the gear lever',
    'load-hides-nothing': 'Nothing, and it does not stick out',
    D6: 'The number plate or the lights',
    D7: 'It sticks out beyond the permitted size',
    outside: 'Outside',
    'cold-meals': 'Cold meals',
    electric: 'Suitable electric appliance',
    E1: 'Stove inside the car',
    E2: 'Stove under the tailgate or in a wooden unit',
    bedding: 'Sleeping bag, blankets',
    'fitted-heater': 'Parking heater fitted by a professional',
    E3: 'Flame or stove',
    E4: 'Engine running',
    E5: 'Fuel heater you fitted yourself',
    F5: 'Electric blanket',
    'windows-ajar': 'Windows slightly open',
    'roof-open': 'Sunroof open all night',
    E8: 'Everything is closed, or the window covers block the air',
    'none-carried': 'None of these',
    E6: 'Gas bottle installed or connected',
    E7: 'Fuel',
    E10: 'Generator planned in the car or against it',
    'no-power': 'No installation',
    'power-station': 'Portable power station',
    'wired-battery': 'Added battery, with a fuse and suitable cables',
    F1: 'Battery without a fuse',
    F2: 'Inverter too powerful for the 12 V socket',
    F3: 'Bare or crushed cables',
    untouched:
      'Nothing drilled, same seats as the registration document, doors free from the inside',
    G1: 'Drilling or screwed furniture',
    G4: 'Conversion without a new approval',
    G5: 'Number of seats changed',
  },
  points: {
    A1: {
      why: 'In a crash, a board does not bend: nothing holds it back, and it goes through the car in one piece.',
      instead:
        'a mattress laid on a seat bridge (a soft support that fills the gap behind the seats); otherwise, a removable platform, strapped in the boot before you drive, rear seat up.',
    },
    A2: {
      why: 'In a crash, a heavy block left in place is thrown forward.',
      instead: 'a box or a bed that folds and goes into the boot before you set off, rear seat up.',
    },
    A3: {
      why: 'In a crash, a load weighs dozens of times its own weight: elastic or string does not hold it.',
      instead:
        'lashing straps attached to the rings in the boot, with the load low down, against the raised rear seat.',
    },
    A4: {
      why: 'In a crash or under hard braking, a rigid object up high falls or flies at head height.',
      instead:
        'rigid and heavy things on the floor, against the raised seat backs; under the roof, only soft and light things, in a net.',
    },
    A5: {
      why: 'In a crash, a heavy loose load becomes a projectile and can break through the seat backs.',
      instead:
        'a place on the floor, against the raised seat backs, and straps on the lashing points given in the manual.',
    },
    B1: {
      why: 'The raised seat back holds the load back in a crash, and a seat belt that has been removed protects nobody.',
      instead:
        'keep the rear seat and all the seat belts: fold the seat down for the night, raise it before you drive. Only the seats that the manual calls removable come out.',
    },
    B3: {
      why: 'These anchor points are designed to hold a person wearing a belt, not furniture.',
      instead:
        'a free-standing bed, strapped to the lashing rings in the boot; the anchor points of the seats and belts are for them alone.',
    },
    B4: {
      why: 'Without the partition, nothing separates the load from the front seats in a crash.',
      instead:
        'keep the original partition, and lash every load: the partition does not replace lashing.',
    },
    B5: {
      why: 'The car was designed and tested with this seat, its belt and its airbags; furniture in its place offers none of that.',
      instead:
        'keep the front seat: slide it forward and recline it for the night, put it back in place before you drive.',
    },
    B7: {
      why: 'An airbag inflates in a few milliseconds: whatever is in front of it is thrown, and a cover can stop it from coming out.',
      instead:
        'keep clear the airbag locations given in the manual, often marked AIRBAG or SRS, and remove whatever is there before you drive.',
    },
    B9: {
      why: 'In a crash, a metal buckle can injure the head or the neck.',
      instead: 'a strap with a plastic quick-release buckle.',
    },
    B10: {
      why: 'Without a seat or a belt, nothing holds a passenger back. In France, everyone travels sitting on a seat, with their belt fastened.',
      instead:
        'keep one seat and one belt for each traveller; the bed is only for when you are parked.',
    },
    C1: {
      why: 'Heavy things up high make the car easier to roll over, in a bend or when you swerve.',
      instead: 'heavy things on the floor, as low as possible, against the raised seat backs.',
    },
    C2: {
      why: 'Under braking, a car loaded on one side only tends to pull away from its line.',
      instead: 'spread the load between left and right.',
    },
    C3: {
      why: 'Heavy things far behind the rear wheels lighten the front: the car steers less well.',
      instead:
        'bring the heavy things to the front of the boot, on the floor, against the raised seat backs.',
    },
    C4: {
      why: 'The roof carries a limited load, given in the manual, and all that weight up high makes the car less stable.',
      instead:
        'roof bars made for the car, and a load, bars included, under the limit in the manual.',
    },
    C5: {
      why: 'In France, exceeding the maximum weight on the registration document (the PTAC) is an offence, and the car can be stopped from going further.',
      instead:
        'add up passengers, equipment, water and luggage, then lighten the car to stay under the maximum weight on the registration document.',
    },
    D1: {
      why: 'In France, this is forbidden: the windscreen and the front windows must let through at least 70% of the light.',
      instead:
        'clear front windows, and window covers put up in the evening and taken down before you drive; only the rear windows may be tinted.',
    },
    D2: {
      why: 'In France, the driver must be able to watch the road behind, whatever the load.',
      instead:
        'equipment below the bottom of the windows; otherwise, both door mirrors well clear.',
    },
    D3: {
      why: 'A window cover creates a blind spot when it stays up while you drive.',
      instead: 'window covers that go up in the evening and come down before you set off.',
    },
    D4: {
      why: 'The driver can no longer brake, steer or change gear freely.',
      instead:
        "a bed that stops behind the driver's seat, to keep the driving position free at all times.",
    },
    D6: {
      why: 'In France, the number plate must stay readable and the rear lights visible, or you risk a fine.',
      instead: 'a second plate and a light board, visible behind the bike rack or the box.',
    },
    D7: {
      why: 'A load that is too long or too wide can hit a pedestrian, a cyclist or another car.',
      instead:
        'in France, nothing sticking out at the front, 3 m at most at the back, 2.55 m wide at most, all firmly tied down.',
    },
    E1: {
      why: 'A stove lit in the car exposes you to fire and to carbon monoxide, a deadly gas with no smell.',
      instead:
        'a kitchen that comes out and is lit outside; on board, an electric kettle on a portable power station.',
    },
    E2: {
      why: 'Wood, the mattress, fabric and the lining of the tailgate can catch fire.',
      instead: 'a stove outside, on a table, at least 1 m from anything that can burn.',
    },
    E3: {
      why: 'A flame inside the car gives off carbon monoxide, a deadly gas you do not notice coming.',
      instead:
        'keep warm with your bedding: a cold-weather sleeping bag, a hot-water bottle, warm nightwear.',
    },
    E4: {
      why: 'Sleeping with the engine running exposes you to poisoning by exhaust fumes, above all when snow blocks the exhaust.',
      instead:
        "keep warm with your bedding, and take the night's electricity from a portable power station.",
    },
    E5: {
      why: 'A poor installation can leak carbon monoxide, a deadly gas with no smell.',
      instead: 'a heater fitted and checked by a specialist, with a carbon monoxide detector.',
    },
    E6: {
      why: 'The gas is heavier than air: a leak builds up on the floor and can explode.',
      instead: 'a bottle connected and used outside, never in the car.',
    },
    E7: {
      why: 'Petrol vapours build up in a closed space and can catch fire.',
      instead: 'store the fuel outside the passenger space, in a ventilated container.',
    },
    E8: {
      why: 'With the windows closed, the air is no longer renewed: the CO2 you breathe out builds up.',
      instead:
        'at least one window open all night, by at least 1.5 cm, with window covers that let the air through.',
    },
    E9: {
      why: 'With three people in the car, the air gets stale much faster than with two.',
      instead: 'all four windows open by at least 2 cm, or two windows open by at least a third.',
    },
    E10: {
      why: 'A generator gives off carbon monoxide, which comes in through the slightly open windows.',
      instead: 'a portable power station, charged from the mains, a solar panel or while driving.',
    },
    F1: {
      why: 'Without a fuse, a short circuit heats the cables and can start a fire.',
      instead:
        'a portable power station, with nothing to wire; otherwise, wiring protected by a fuse and left to a professional.',
    },
    F2: {
      why: "An inverter (it turns the car's 12 V into 230 V) that is too powerful overheats the socket, with a risk of fire.",
      instead:
        'an inverter under the limit of the socket, given in the manual; for more power, a portable power station.',
    },
    F3: {
      why: 'A damaged cable can cause a short circuit and start a fire.',
      instead:
        'undamaged cables, away from the doors and the seat rails, on a circuit protected by a fuse.',
    },
    F5: {
      why: 'Folded or trapped under the mattress, an electric blanket can overheat and catch fire.',
      instead: 'a cold-weather sleeping bag and a hot-water bottle.',
    },
    G1: {
      why: 'In France, fixed equipment is a grey area: the insurer and the inspection centre may judge it differently.',
      instead: 'free-standing equipment, with nothing fixed, that comes out in a few minutes.',
    },
    G4: {
      why: 'In France, a major conversion needs a new approval from the vehicle authority (the DREAL), then an updated registration document.',
      instead:
        'free-standing equipment that does not transform the car; otherwise, the request for approval before you drive.',
    },
    G5: {
      why: 'In France, the registration document gives the number of seats, and a missing seat is noted at the vehicle inspection.',
      instead: 'keep the seats, or put them back on their original anchor points.',
    },
    I1: {
      why: 'Alone in the car, a child can touch the controls or release the handbrake.',
      instead: 'children sleep with an adult.',
    },
    I2: {
      why: 'Without its place and its belt, the child seat no longer holds the child in a crash.',
      instead: 'keep free, with its seat belt, the place where the child seat goes.',
    },
  },
};
