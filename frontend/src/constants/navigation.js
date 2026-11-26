import { ROLES } from './roles.js';
import { PATHS } from '../routes/paths.js';

export const NAV_LINKS_BY_ROLE = {
  visitor: [{ label: 'Courses', to: PATHS.home }],
  [ROLES.STUDENT]: [
    { label: 'Courses', to: PATHS.home },
    { label: 'My learning', to: PATHS.myLearning },
    { label: 'My grades', to: PATHS.myGrades },
  ],
  [ROLES.INSTRUCTOR]: [
    { label: 'Courses', to: PATHS.home },
    { label: 'My courses', to: PATHS.instructorCourses },
  ],
  [ROLES.ADMIN]: [
    { label: 'Overview', to: PATHS.admin, end: true },
    { label: 'Users', to: PATHS.adminUsers },
    { label: 'Courses', to: PATHS.adminCourses },
  ],
};
