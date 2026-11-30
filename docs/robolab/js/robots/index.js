// Списък на роботите. За нов робот: нов файл в тази папка със същия интерфейс и ред тук.
// Robot registry. To add a robot, create a file with the same interface and list it here.
//
// Интерфейс на описанието (def):
//   id, icon, name{bg,en,de}, about{bg,en,de}, spawn{x,y,yaw}, cameras[{id,label,fovy}]
//   xml(prefix, pose) → { body, actuator?, sensor?, equality?, contact? }   (MJCF фрагменти)
//   create(sim, prefix, pose) → контролер
// Интерфейс на контролера:
//   reset(), control(dt) – 100 Hz, manual(input, dt), run(action) → Promise<string>, cancel(why),
//   proprio() → обект със сензорите, selfDescription() и actionsSpec() → текст за езиковия модел,
//   truePose() – само за камерата „следи“, роботът не я ползва.
import { car } from './car.js';
import { arm } from './arm.js';

export const ROBOTS = [car, arm];
export const robotById = id => ROBOTS.find(r => r.id === id);
