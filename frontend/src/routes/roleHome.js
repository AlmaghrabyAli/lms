import { ROLES } from '../constants/roles.js';
import { PATHS } from './paths.js';

export function roleHome(role) {
  switch (role) {
    case ROLES.STUDENT:
      return PATHS.myLearning;
    case ROLES.INSTRUCTOR:
      return PATHS.instructorCourses;
    case ROLES.ADMIN:
      return PATHS.admin;
    default:
      return PATHS.home;
  }
}
