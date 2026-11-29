import { modulesOf } from './curriculum';
import type { MRow, Row } from './build';

const mods = modulesOf('Physics');
const [MEAS, MOT, FOR, ENG, HEAT, ELE] = mods.map((m) => m.title) as [string, string, string, string, string, string];

/** Adaptive placement pool: 8 per level, level order 1..5. g = 10 N/kg where used. */
export const PHYSICS_PLACEMENT: Row[] = [
  // Level 1
  [MEAS, 1, 'Which is the SI unit of length?', 'metre', ['kilogram', 'second', 'litre'], 'Length is measured in metres.'],
  [MEAS, 1, 'Which instrument measures mass?', 'Beam balance', ['Ruler', 'Thermometer', 'Stopwatch'], 'A balance compares or measures mass.'],
  [MOT, 1, 'Which instrument measures time?', 'Stopwatch', ['Thermometer', 'Ammeter', 'Ruler'], 'A stopwatch measures how long something takes.'],
  [FOR, 1, 'A push or a pull is called a', 'force', ['heat', 'speed', 'mass'], 'Pushes and pulls are forces.'],
  [HEAT, 1, 'Which tool measures temperature?', 'Thermometer', ['Ruler', 'Voltmeter', 'Beam balance'], 'A thermometer measures how hot or cold something is.'],
  [HEAT, 1, 'At sea level, pure water boils at what temperature (°C)?', '100', ['0', '50', '212'], 'Water boils at 100 °C (212 is the same temperature in °F).'],
  [ELE, 1, 'Which of these is a good conductor of electricity?', 'Copper', ['Rubber', 'Plastic', 'Wood'], 'Metals such as copper let electric current flow easily.'],
  [ENG, 1, 'The energy of a moving object is called', 'kinetic energy', ['potential energy', 'nuclear energy', 'sound energy'], 'Moving objects have kinetic energy.'],
  // Level 2
  [MEAS, 2, 'How many grams are in 1 kilogram?', '1,000', ['100', '10', '10,000'], 'Kilo means one thousand.'],
  [MEAS, 2, 'Which is the SI unit of time?', 'second', ['minute', 'hour', 'day'], 'The second is the SI unit of time.'],
  [MOT, 2, 'Speed is calculated as', 'distance ÷ time', ['time ÷ distance', 'distance × time', 'mass ÷ time'], 'Speed = distance ÷ time.'],
  [FOR, 2, 'Which is the SI unit of force?', 'newton', ['joule', 'watt', 'pascal'], 'Force is measured in newtons (N).'],
  [ENG, 2, 'Which is the SI unit of energy?', 'joule', ['newton', 'watt', 'volt'], 'Energy and work are measured in joules (J).'],
  [HEAT, 2, 'Heat naturally flows from', 'hot objects to cold objects', ['cold objects to hot objects', 'large objects to small objects', 'light objects to heavy objects'], 'Heat always flows from a hotter place to a colder place.'],
  [ELE, 2, 'Which is the SI unit of electric current?', 'ampere', ['volt', 'ohm', 'watt'], 'Current is measured in amperes (A).'],
  [FOR, 2, 'Which force opposes sliding between two surfaces?', 'Friction', ['Gravity', 'Magnetism', 'Tension'], 'Friction acts against sliding.'],
  // Level 3
  [MOT, 3, 'A bus travels 120 km in 2 hours. What is its average speed?', '60 km/h', ['240 km/h', '30 km/h', '122 km/h'], 'Speed = 120 ÷ 2 = 60 km/h.'],
  [FOR, 3, 'A 5 kg object accelerates at 2 m/s². What is the net force on it?', '10 N', ['2.5 N', '7 N', '3 N'], 'F = ma = 5 × 2 = 10 N.'],
  [ENG, 3, 'A force of 20 N moves an object 3 m in its own direction. How much work is done?', '60 J', ['23 J', '17 J', '6.7 J'], 'Work = force × distance = 20 × 3 = 60 J.'],
  [HEAT, 3, 'Which is the SI unit of temperature?', 'kelvin', ['degree Celsius', 'degree Fahrenheit', 'joule'], 'The kelvin (K) is the SI base unit of temperature.'],
  [ELE, 3, 'A 12 V supply drives a current through a 4 Ω resistor. What is the current?', '3 A', ['48 A', '8 A', '16 A'], 'I = V ÷ R = 12 ÷ 4 = 3 A.'],
  [MEAS, 3, 'What is the volume of a cube with sides of 3 cm?', '27 cm³', ['9 cm³', '18 cm³', '6 cm³'], 'Volume = 3 × 3 × 3 = 27 cm³.'],
  [FOR, 3, 'Take g = 10 N/kg. What is the weight of a 6 kg object?', '60 N', ['6 N', '16 N', '0.6 N'], 'Weight = mass × g = 6 × 10 = 60 N.'],
  [ENG, 3, 'An engine does 600 J of work in 10 s. What is its power?', '60 W', ['6,000 W', '610 W', '0.6 W'], 'Power = work ÷ time = 600 ÷ 10 = 60 W.'],
  // Level 4
  [MOT, 4, 'A car speeds up from 0 to 20 m/s in 5 s. What is its acceleration?', '4 m/s²', ['100 m/s²', '25 m/s²', '0.25 m/s²'], 'a = change in speed ÷ time = 20 ÷ 5 = 4 m/s².'],
  [FOR, 4, "Newton's first law: an object keeps its state of rest or constant velocity unless acted on by", 'an unbalanced force', ['gravity only', 'friction only', 'heat'], 'Only an unbalanced (resultant) force changes motion.'],
  [ENG, 4, 'Take g = 10 N/kg. A 2 kg ball is 5 m above the ground. What is its potential energy?', '100 J', ['10 J', '7 J', '50 J'], 'PE = mgh = 2 × 10 × 5 = 100 J.'],
  [ENG, 4, 'A 3 kg trolley moves at 4 m/s. What is its kinetic energy?', '24 J', ['12 J', '48 J', '6 J'], 'KE = ½mv² = ½ × 3 × 16 = 24 J.'],
  [HEAT, 4, 'How does heat travel from the Sun to the Earth through space?', 'Radiation', ['Conduction', 'Convection', 'Evaporation'], 'Radiation needs no material to travel through.'],
  [ELE, 4, 'Two 6 Ω resistors are connected in series. What is the total resistance?', '12 Ω', ['3 Ω', '6 Ω', '36 Ω'], 'In series, resistances add: 6 + 6 = 12 Ω.'],
  [ELE, 4, 'A heater draws 5 A from a 220 V supply. What is its power?', '1,100 W', ['44 W', '225 W', '215 W'], 'P = V × I = 220 × 5 = 1,100 W.'],
  [MEAS, 4, 'A block has mass 500 g and volume 250 cm³. What is its density?', '2 g/cm³', ['0.5 g/cm³', '250 g/cm³', '750 g/cm³'], 'Density = mass ÷ volume = 500 ÷ 250 = 2 g/cm³.'],
  // Level 5
  [MOT, 5, 'A ball thrown upward is at its highest point for an instant. What is its acceleration then?', 'About 10 m/s² downward', ['Zero', 'About 10 m/s² upward', 'Infinite'], 'Gravity still pulls on the ball, so it keeps accelerating downward at about 10 m/s².'],
  [FOR, 5, 'A 1,000 kg car brakes uniformly from 20 m/s to rest in 4 s. What is the braking force?', '5,000 N', ['2,000 N', '20,000 N', '250 N'], 'a = 20 ÷ 4 = 5 m/s². F = ma = 1,000 × 5 = 5,000 N.'],
  [ENG, 5, 'A machine gives 500 J of useful work from 800 J of input energy. What is its efficiency?', '62.5%', ['37.5%', '160%', '80%'], 'Efficiency = 500 ÷ 800 × 100 = 62.5%.'],
  [ENG, 5, 'Take g = 10 N/kg. A 60 kg student climbs 5 m of stairs in 10 s. What is the power developed?', '300 W', ['30 W', '3,000 W', '600 W'], 'Work = 60 × 10 × 5 = 3,000 J. Power = 3,000 ÷ 10 = 300 W.'],
  [HEAT, 5, 'How much energy heats 2 kg of water by 10 °C? (c = 4,200 J/kg°C)', '84,000 J', ['8,400 J', '42,000 J', '840,000 J'], 'Q = mcΔθ = 2 × 4,200 × 10 = 84,000 J.'],
  [ELE, 5, 'Two 6 Ω resistors are connected in parallel. What is the total resistance?', '3 Ω', ['12 Ω', '6 Ω', '36 Ω'], '1/R = 1/6 + 1/6 = 1/3, so R = 3 Ω.'],
  [ELE, 5, 'A 2 kW heater runs for 3 hours. How much energy does it use?', '6 kWh', ['1.5 kWh', '5 kWh', '0.67 kWh'], 'Energy = power × time = 2 × 3 = 6 kWh.'],
  [FOR, 5, 'A force of 200 N acts on an area of 0.5 m². What is the pressure?', '400 Pa', ['100 Pa', '200.5 Pa', '0.0025 Pa'], 'Pressure = force ÷ area = 200 ÷ 0.5 = 400 Pa.'],
];

const mrows = (title: string, rows: MRow[]): Row[] => rows.map(([l, q, a, w, y]): Row => [title, l, q, a, w, y]);

/** Module quizzes: 10 per module, levels 1,1,2,2,... spread. */
export const PHYSICS_MODULES: Row[][] = [
  mrows(MEAS, [
    [1, 'Which is the SI unit of mass?', 'kilogram', ['gram', 'tonne', 'newton'], 'The kilogram is the SI unit of mass.'],
    [1, 'Which quantity is measured in seconds?', 'Time', ['Length', 'Mass', 'Volume'], 'Seconds measure time.'],
    [2, 'Which instrument measures the volume of a liquid?', 'Measuring cylinder', ['Ruler', 'Stopwatch', 'Thermometer'], 'A measuring cylinder has a volume scale.'],
    [2, 'How many metres are in 150 cm?', '1.5 m', ['15 m', '0.15 m', '150 m'], '100 cm = 1 m, so 150 cm = 1.5 m.'],
    [2, 'The prefix "kilo" means', '1,000', ['100', '10', '1/1,000'], 'Kilo means one thousand.'],
    [3, 'A rectangle is 8 m long and 5 m wide. What is its area?', '40 m²', ['13 m²', '26 m²', '40 m'], 'Area = 8 × 5 = 40 square metres.'],
    [3, 'A sample has mass 200 g and volume 50 cm³. What is its density?', '4 g/cm³', ['0.25 g/cm³', '150 g/cm³', '10,000 g/cm³'], 'Density = 200 ÷ 50 = 4 g/cm³.'],
    [3, 'Which of these is a scalar quantity (no direction)?', 'Mass', ['Velocity', 'Force', 'Displacement'], 'Mass has size only. Velocity, force and displacement have direction.'],
    [4, 'Convert 36 km/h to m/s.', '10 m/s', ['3.6 m/s', '36 m/s', '129.6 m/s'], '36 × 1,000 m ÷ 3,600 s = 10 m/s.'],
    [5, 'A length of 0.0045 m written in standard form is', '4.5 × 10⁻³ m', ['4.5 × 10⁻² m', '4.5 × 10⁻⁴ m', '4.5 × 10³ m'], 'Move the decimal point 3 places to the right: 4.5 × 10⁻³.'],
  ]),
  mrows(MOT, [
    [1, 'Which unit is used for speed?', 'm/s', ['kg', 'N', 'J'], 'Speed is distance per time, such as metres per second.'],
    [1, 'An object that stays in the same place is said to be at', 'rest', ['terminal speed', 'uniform acceleration', 'free fall'], 'No change of position means the object is at rest.'],
    [2, 'A runner covers 100 m in 20 s. What is the speed?', '5 m/s', ['2,000 m/s', '0.2 m/s', '80 m/s'], '100 ÷ 20 = 5 m/s.'],
    [2, 'What does velocity have that speed does not?', 'Direction', ['Mass', 'Units', 'Time'], 'Velocity is speed in a given direction.'],
    [3, 'How long does a 150 km journey take at 50 km/h?', '3 hours', ['0.33 hours', '200 hours', '7,500 hours'], 'Time = distance ÷ speed = 150 ÷ 50 = 3 hours.'],
    [3, 'Acceleration is the rate of change of', 'velocity', ['distance', 'mass', 'force'], 'Acceleration = change in velocity ÷ time.'],
    [3, 'A car goes from 10 m/s to 30 m/s in 5 s. What is its acceleration?', '4 m/s²', ['6 m/s²', '8 m/s²', '20 m/s²'], '(30 − 10) ÷ 5 = 4 m/s².'],
    [4, 'On a distance-time graph, a horizontal line means the object is', 'at rest', ['moving at constant speed', 'accelerating', 'slowing down'], 'The distance is not changing, so the object is not moving.'],
    [4, 'Take g = 10 m/s². An object falls from rest for 3 s. How fast is it moving?', '30 m/s', ['3 m/s', '15 m/s', '45 m/s'], 'v = g × t = 10 × 3 = 30 m/s.'],
    [5, 'The area under a speed-time graph gives', 'distance travelled', ['acceleration', 'force', 'time taken'], 'Speed × time = distance, which is the area under the graph.'],
  ]),
  mrows(FOR, [
    [1, 'Which force pulls objects towards the Earth?', 'Gravity', ['Friction', 'Magnetism', 'Tension'], 'Gravity pulls objects towards the centre of the Earth.'],
    [1, 'Which of these is a contact force?', 'Friction', ['Gravitational force', 'Magnetic force', 'Electrostatic force'], 'Friction needs surfaces to touch.'],
    [2, 'Take g = 10 N/kg. What is the weight of a 4 kg object?', '40 N', ['4 N', '14 N', '0.4 N'], 'Weight = 4 × 10 = 40 N.'],
    [2, 'Which instrument measures force?', 'Spring balance (newton meter)', ['Thermometer', 'Voltmeter', 'Stopwatch'], 'A spring balance reads force in newtons.'],
    [3, 'A 3 kg object accelerates at 4 m/s². What is the net force?', '12 N', ['7 N', '0.75 N', '1.3 N'], 'F = ma = 3 × 4 = 12 N.'],
    [3, 'If the forces on an object are balanced, the resultant force is', 'zero', ['equal to its weight', 'equal to its mass', 'at its maximum'], 'Balanced forces cancel out.'],
    [4, 'When you push a wall, the wall pushes back with a force that is', 'equal in size and opposite in direction', ['larger and in the same direction', 'smaller and in the same direction', 'zero'], "Newton's third law: action and reaction are equal and opposite."],
    [4, 'A force of 500 N acts on an area of 2 m². What is the pressure?', '250 Pa', ['1,000 Pa', '502 Pa', '0.004 Pa'], 'Pressure = 500 ÷ 2 = 250 Pa.'],
    [5, 'A 2 kg object has a 12 N push to the right and 4 N of friction to the left. What is its acceleration?', '4 m/s²', ['6 m/s²', '8 m/s²', '2 m/s²'], 'Net force = 12 − 4 = 8 N. a = 8 ÷ 2 = 4 m/s².'],
    [5, 'A spring extends 4 cm under a 2 N load. Within its limit, how far does it extend under 5 N?', '10 cm', ['8 cm', '12 cm', '6 cm'], "Hooke's law: extension is proportional to load. 2 cm per N × 5 N = 10 cm."],
  ]),
  mrows(ENG, [
    [1, 'Energy stored in food and fuel is', 'chemical energy', ['kinetic energy', 'sound energy', 'light energy'], 'Food and fuel store chemical energy.'],
    [1, 'Which of these is a renewable source of energy?', 'Solar energy', ['Coal', 'Petroleum', 'Natural gas'], 'The Sun keeps shining, so solar energy is renewable.'],
    [2, 'Which is the SI unit of power?', 'watt', ['joule', 'newton', 'pascal'], 'Power is measured in watts (W).'],
    [2, 'The idea that energy cannot be created or destroyed, only changed, is the law of', 'conservation of energy', ['gravity', 'motion', 'reflection'], 'The total energy stays the same when it changes form.'],
    [2, 'A fan mainly changes electrical energy into', 'kinetic energy', ['sound energy', 'chemical energy', 'nuclear energy'], 'The blades move, so they gain kinetic energy.'],
    [3, 'A force of 50 N moves an object 4 m in its own direction. How much work is done?', '200 J', ['54 J', '12.5 J', '46 J'], 'Work = 50 × 4 = 200 J.'],
    [3, 'Take g = 10 N/kg. What is the potential energy of a 3 kg object 10 m high?', '300 J', ['30 J', '150 J', '13 J'], 'PE = mgh = 3 × 10 × 10 = 300 J.'],
    [4, 'An appliance transfers 3,000 J in 1 minute. What is its power?', '50 W', ['180,000 W', '2,940 W', '0.02 W'], '3,000 J ÷ 60 s = 50 W.'],
    [4, 'What is the kinetic energy of a 2 kg object moving at 6 m/s?', '36 J', ['12 J', '72 J', '18 J'], 'KE = ½ × 2 × 36 = 36 J.'],
    [5, 'A machine gives 150 J of useful energy from 600 J of input. What is its efficiency?', '25%', ['75%', '4%', '40%'], '150 ÷ 600 × 100 = 25%.'],
  ]),
  mrows(HEAT, [
    [1, 'At what temperature (°C) does pure water freeze?', '0', ['100', '32', '10'], 'Water freezes at 0 °C (32 is the same point in °F).'],
    [1, 'Which of these is the best conductor of heat?', 'Copper', ['Wood', 'Plastic', 'Air'], 'Metals conduct heat well.'],
    [2, 'Heat travels through solids mainly by', 'conduction', ['convection', 'radiation', 'evaporation'], 'In solids, particles pass energy to their neighbours.'],
    [2, 'Hot air rising and cooler air sinking forms', 'convection currents', ['conduction currents', 'radiation beams', 'reflection'], 'Convection happens in fluids (liquids and gases).'],
    [2, 'When a metal rod is heated, it', 'expands', ['contracts', 'loses mass', 'becomes magnetic'], 'Most solids expand when heated.'],
    [3, 'Which surface absorbs the most radiant heat?', 'Dull black', ['Shiny white', 'Shiny silver', 'Light yellow'], 'Dull black surfaces absorb and emit radiation best.'],
    [3, 'Water boils at about what temperature in kelvin?', '373 K', ['100 K', '273 K', '473 K'], 'K = °C + 273, so 100 °C = 373 K.'],
    [3, 'Sweating cools the body because evaporation', 'takes heat from the skin', ['adds heat to the skin', 'blocks radiation', 'makes the skin conduct'], 'The fastest, hottest particles escape, taking energy with them.'],
    [4, 'How much energy heats 0.5 kg of water by 20 °C? (c = 4,200 J/kg°C)', '42,000 J', ['4,200 J', '84,000 J', '2,100 J'], 'Q = 0.5 × 4,200 × 20 = 42,000 J.'],
    [5, 'The vacuum between the double walls of a flask mainly reduces heat transfer by', 'conduction and convection', ['radiation only', 'evaporation only', 'reflection only'], 'A vacuum has no particles to conduct or carry heat. The silvered walls reduce radiation.'],
  ]),
  mrows(ELE, [
    [1, 'Which of these is a good insulator?', 'Rubber', ['Copper', 'Iron', 'Aluminium'], 'Rubber does not let current flow easily.'],
    [1, 'Which part of a simple circuit supplies electrical energy?', 'Cell (battery)', ['Bulb', 'Switch', 'Wire'], 'The cell provides the energy that pushes the current.'],
    [2, 'Which is the SI unit of voltage?', 'volt', ['ampere', 'ohm', 'watt'], 'Voltage is measured in volts (V).'],
    [2, 'An ammeter is connected', 'in series', ['in parallel', 'across the battery only', 'anywhere'], 'An ammeter must carry the same current as the component it measures.'],
    [2, 'When a switch is open,', 'the circuit is broken and no current flows', ['the bulb is brighter', 'the current doubles', 'the battery charges'], 'An open switch leaves a gap in the circuit.'],
    [3, 'A current of 2 A flows through a 5 Ω resistor. What is the voltage across it?', '10 V', ['7 V', '2.5 V', '0.4 V'], 'V = I × R = 2 × 5 = 10 V.'],
    [3, 'A voltmeter is connected', 'in parallel', ['in series', 'only after the bulb', 'only before the switch'], 'A voltmeter measures the voltage across a component, so it goes in parallel.'],
    [4, 'A 12 V supply drives a 3 A current. What is the power?', '36 W', ['4 W', '15 W', '0.25 W'], 'P = V × I = 12 × 3 = 36 W.'],
    [4, 'Three 2 Ω resistors are connected in series. What is the total resistance?', '6 Ω', ['0.67 Ω', '2 Ω', '8 Ω'], 'Resistances in series add: 2 + 2 + 2 = 6 Ω.'],
    [5, 'Two 4 Ω resistors are connected in parallel. What is the total resistance?', '2 Ω', ['8 Ω', '4 Ω', '16 Ω'], '1/R = 1/4 + 1/4 = 1/2, so R = 2 Ω.'],
  ]),
];

/** Millionaire pool: 6 per level, level order 1..5. */
export const PHYSICS_GAME: Row[] = [
  // Level 1
  ['Light and sound', 1, 'Which travels faster, light or sound?', 'Light', ['Sound', 'They travel at the same speed', 'Neither moves'], 'Light is far faster than sound.'],
  ['Light and sound', 1, 'What do we call the bouncing back of light from a mirror?', 'Reflection', ['Refraction', 'Absorption', 'Dispersion'], 'Light bouncing off a surface is reflection.'],
  ['Light and sound', 1, 'Which of these is a luminous object (makes its own light)?', 'The Sun', ['The Moon', 'A mirror', 'A book'], 'The Sun produces its own light.'],
  ['Magnetism', 1, 'Which of these is attracted by a magnet?', 'Iron', ['Plastic', 'Wood', 'Glass'], 'Iron is a magnetic material.'],
  ['Forces', 1, 'In which direction does gravity pull objects on Earth?', 'Towards the centre of the Earth', ['Upwards', 'Sideways', 'In no direction'], 'Gravity pulls things down, towards the centre of the Earth.'],
  ['Magnetism', 1, 'How many poles does a magnet have?', 'Two', ['One', 'Three', 'Four'], 'Every magnet has a north and a south pole.'],
  // Level 2
  ['Light and sound', 2, 'The bending of light as it passes from air into water is called', 'refraction', ['reflection', 'absorption', 'evaporation'], 'Light changes direction when its speed changes.'],
  ['Light and sound', 2, 'A rainbow shows that white light is made of', 'many colours', ['one colour', 'only black', 'only heat'], 'Raindrops split white light into its colours.'],
  ['Light and sound', 2, 'Sound cannot travel through', 'a vacuum', ['water', 'steel', 'air'], 'Sound needs particles to pass the vibrations along.'],
  ['Magnetism', 2, 'Two like magnetic poles (north and north)', 'repel', ['attract', 'cancel out', 'melt'], 'Like poles repel, unlike poles attract.'],
  ['Waves', 2, 'Which is the SI unit of frequency?', 'hertz', ['metre', 'watt', 'decibel'], 'Frequency is measured in hertz (Hz).'],
  ['Space', 2, 'The Earth takes about how long to orbit the Sun once?', 'One year', ['One day', 'One month', 'Ten years'], 'One orbit of the Sun is one year.'],
  // Level 3
  ['Waves', 3, 'The speed of light is about', '3 × 10⁸ m/s', ['3 × 10⁶ m/s', '3 × 10⁴ m/s', '3 × 10² m/s'], 'Light travels about 300,000,000 m/s.'],
  ['Waves', 3, 'A wave has wavelength 2 m and frequency 5 Hz. What is its speed?', '10 m/s', ['2.5 m/s', '7 m/s', '0.4 m/s'], 'v = f × λ = 5 × 2 = 10 m/s.'],
  ['Light and sound', 3, 'An echo is caused by sound', 'reflecting off a surface', ['refracting in air', 'being absorbed', 'becoming light'], 'The sound bounces back to the listener.'],
  ['Waves', 3, 'Which of these is a transverse wave?', 'Light', ['Sound in air', 'Ultrasound', 'A pressure wave in a gas'], 'Light waves vibrate at right angles to their direction of travel.'],
  ['Electricity', 3, 'Rubbing a balloon on hair gives the balloon', 'an electric charge', ['more mass', 'a magnet', 'a new colour'], 'Rubbing transfers electrons, which charges the balloon.'],
  ['Light and sound', 3, 'You stand 2 m in front of a plane mirror. How far behind the mirror does your image appear?', '2 m', ['1 m', '4 m', '0 m'], 'The image is as far behind the mirror as you are in front of it.'],
  // Level 4
  ['Light and sound', 4, 'A ray hits a plane mirror at an angle of incidence of 30°. What is the angle of reflection?', '30°', ['60°', '90°', '0°'], 'The angle of reflection equals the angle of incidence.'],
  ['Light and sound', 4, 'The pitch of a sound depends on its', 'frequency', ['amplitude', 'speed in air', 'colour'], 'Higher frequency gives a higher pitch.'],
  ['Light and sound', 4, 'The loudness of a sound depends on its', 'amplitude', ['frequency', 'wavelength', 'colour'], 'Bigger vibrations (larger amplitude) sound louder.'],
  ['Light and sound', 4, 'Which of these can focus parallel light rays to a point?', 'Convex lens', ['Concave lens', 'Plane mirror', 'Flat glass sheet'], 'A convex (converging) lens brings light together.'],
  ['Atoms', 4, 'Which particle in an atom has a negative charge?', 'Electron', ['Proton', 'Neutron', 'Nucleus'], 'Electrons are negative, protons positive, neutrons neutral.'],
  ['Electricity', 4, 'A transformer changes the size of', 'an alternating voltage', ['a direct current into heat', 'mass', 'frequency into speed'], 'Transformers work only with alternating current.'],
  // Level 5
  ['Atoms', 5, 'A sample of 80 g has a half-life of 2 days. How much is left after 6 days?', '10 g', ['40 g', '20 g', '26.7 g'], '6 days is 3 half-lives: 80 → 40 → 20 → 10 g.'],
  ['Electricity', 5, 'A transformer has 100 primary turns and 500 secondary turns. The input is 20 V. What is the output?', '100 V', ['4 V', '120 V', '20 V'], 'Output = 20 × (500 ÷ 100) = 100 V.'],
  ['Waves', 5, 'A wave has frequency 50 Hz and wavelength 6 m. What is its speed?', '300 m/s', ['56 m/s', '8.3 m/s', '120 m/s'], 'v = f × λ = 50 × 6 = 300 m/s.'],
  ['Light and sound', 5, 'Total internal reflection can happen when light travels from', 'a denser to a less dense medium above the critical angle', ['a less dense to a denser medium', 'air into a vacuum at 0°', 'a mirror into air'], 'It needs a denser-to-less-dense boundary and an angle larger than the critical angle.'],
  ['Atoms', 5, 'Which radiation is the most penetrating?', 'Gamma rays', ['Alpha particles', 'Beta particles', 'Visible light'], 'Gamma rays pass through most materials and need thick lead or concrete to stop them.'],
  ['Forces', 5, 'A falling object reaches terminal velocity when', 'air resistance equals its weight', ['its weight becomes zero', 'its mass doubles', 'its speed becomes zero'], 'The forces balance, so it stops accelerating.'],
];
