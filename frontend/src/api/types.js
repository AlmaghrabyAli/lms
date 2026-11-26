/**
 * @typedef {'Student' | 'Instructor' | 'Admin'} UserRole
 * @typedef {'Beginner' | 'Intermediate' | 'Advanced'} CourseLevel
 * @typedef {'Video' | 'Text' | 'Link'} LessonType
 * @typedef {'SingleChoice' | 'MultipleChoice' | 'TrueFalse'} QuestionType
 * @typedef {'NotSubmitted' | 'Submitted' | 'Graded'} SubmissionStatus
 * @typedef {'Up' | 'Down'} MoveDirection
 *
 * @typedef {Object} HealthResponse
 * @property {string} status
 * @property {string} time
 *
 * @typedef {Object} User
 * @property {number} id
 * @property {string} fullName
 * @property {string} email
 * @property {UserRole} role
 *
 * @typedef {Object} AuthResponse
 * @property {string} accessToken
 * @property {string} expiresAtUtc
 * @property {User} user
 *
 * @typedef {Object} CourseListItem
 * @property {number} id
 * @property {string} title
 * @property {string} slug
 * @property {string} description
 * @property {string} category
 * @property {CourseLevel} level
 * @property {string | null} thumbnailUrl
 * @property {string} instructorName
 * @property {number} moduleCount
 * @property {number} lessonCount
 * @property {number} totalDurationMinutes
 * @property {string} createdAt
 *
 * @typedef {Object} PagedResult
 * @property {Array<any>} items
 * @property {number} totalCount
 * @property {number} page
 * @property {number} pageSize
 * @property {number} totalPages
 *
 * @typedef {Object} PublicLessonOutline
 * @property {number} id
 * @property {string} title
 * @property {LessonType} type
 * @property {number} orderIndex
 * @property {number | null} durationMinutes
 *
 * @typedef {Object} PublicModuleOutline
 * @property {number} id
 * @property {string} title
 * @property {number} orderIndex
 * @property {Array<PublicLessonOutline>} lessons
 *
 * @typedef {Object} CourseDetails
 * @property {number} id
 * @property {string} title
 * @property {string} slug
 * @property {string} description
 * @property {string} category
 * @property {CourseLevel} level
 * @property {string | null} thumbnailUrl
 * @property {number} instructorId
 * @property {string} instructorName
 * @property {number} moduleCount
 * @property {number} lessonCount
 * @property {number} totalDurationMinutes
 * @property {string} createdAt
 * @property {string} updatedAt
 * @property {Array<PublicModuleOutline>} modules
 *
 * @typedef {Object} Enrollment
 * @property {number} id
 * @property {number} courseId
 * @property {string} title
 * @property {string} slug
 * @property {string} category
 * @property {CourseLevel} level
 * @property {string | null} thumbnailUrl
 * @property {string} instructorName
 * @property {boolean} isAvailable
 * @property {number} totalLessons
 * @property {number} completedLessons
 * @property {number} progressPercent
 * @property {string} enrolledAt
 * @property {string | null} completedAt
 *
 * @typedef {Object} ContinueLearning
 * @property {number} courseId
 * @property {string} courseTitle
 * @property {number} progressPercent
 * @property {number} nextLessonId
 * @property {string} nextLessonTitle
 *
 * @typedef {Object} UpcomingAssignmentItem
 * @property {number} assignmentId
 * @property {number} courseId
 * @property {string} courseTitle
 * @property {string} title
 * @property {string | null} dueDate
 *
 * @typedef {Object} RecentQuizResultItem
 * @property {number} attemptId
 * @property {number} quizId
 * @property {number} courseId
 * @property {string} courseTitle
 * @property {string} quizTitle
 * @property {number} scorePercent
 * @property {boolean} passed
 * @property {string} submittedAt
 *
 * @typedef {Object} StudentDashboard
 * @property {number} enrolledCount
 * @property {number} completedCount
 * @property {number} inProgressCount
 * @property {number} completedLessonsCount
 * @property {ContinueLearning | null} continueLearning
 * @property {Array<Enrollment>} enrollments
 * @property {Array<UpcomingAssignmentItem>} upcomingAssignments
 * @property {Array<RecentQuizResultItem>} recentQuizResults
 *
 * @typedef {Object} AssignmentGradeRow
 * @property {number} submissionId
 * @property {number} assignmentId
 * @property {number} courseId
 * @property {string} courseTitle
 * @property {string} assignmentTitle
 * @property {number | null} score
 * @property {number} maxScore
 * @property {string | null} feedback
 * @property {boolean} isLate
 * @property {string} submittedAt
 * @property {string | null} gradedAt
 *
 * @typedef {Object} QuizGradeRow
 * @property {number} quizId
 * @property {number} courseId
 * @property {string} courseTitle
 * @property {string} quizTitle
 * @property {number} attemptsUsed
 * @property {number | null} bestScorePercent
 * @property {boolean} passed
 * @property {string | null} lastSubmittedAt
 *
 * @typedef {Object} StudentGrades
 * @property {Array<AssignmentGradeRow>} assignments
 * @property {Array<QuizGradeRow>} quizzes
 *
 * @typedef {Object} LessonLearnItem
 * @property {number} id
 * @property {string} title
 * @property {LessonType} type
 * @property {number} orderIndex
 * @property {number | null} durationMinutes
 * @property {boolean} isCompleted
 *
 * @typedef {Object} ModuleLearnItem
 * @property {number} id
 * @property {string} title
 * @property {number} orderIndex
 * @property {Array<LessonLearnItem>} lessons
 *
 * @typedef {Object} CourseLearnOutline
 * @property {number} courseId
 * @property {string} title
 * @property {string} slug
 * @property {number} totalLessons
 * @property {number} completedLessons
 * @property {number} progressPercent
 * @property {string | null} enrollmentCompletedAt
 * @property {Array<ModuleLearnItem>} modules
 *
 * @typedef {Object} LessonContent
 * @property {number} id
 * @property {number} courseId
 * @property {number} moduleId
 * @property {string} title
 * @property {LessonType} type
 * @property {string | null} videoUrl
 * @property {string | null} content
 * @property {string | null} externalUrl
 * @property {number | null} durationMinutes
 * @property {number} orderIndex
 * @property {boolean} isCompleted
 * @property {number | null} previousLessonId
 * @property {number | null} nextLessonId
 *
 * @typedef {Object} LessonProgressUpdate
 * @property {number} lessonId
 * @property {boolean} isLessonCompleted
 * @property {number} courseId
 * @property {number} completedLessons
 * @property {number} totalLessons
 * @property {number} progressPercent
 * @property {boolean} courseCompleted
 * @property {string | null} enrollmentCompletedAt
 *
 * @typedef {Object} StudentQuizSummary
 * @property {number} id
 * @property {number | null} moduleId
 * @property {string} title
 * @property {number} passingScorePercent
 * @property {number | null} maxAttempts
 * @property {number} questionCount
 * @property {number} totalPoints
 * @property {number} attemptsUsed
 * @property {number | null} bestScorePercent
 * @property {boolean} passed
 * @property {number | null} inProgressAttemptId
 *
 * @typedef {Object} StudentQuizDetail
 * @property {number} id
 * @property {number} courseId
 * @property {number | null} moduleId
 * @property {string} title
 * @property {string | null} description
 * @property {number} passingScorePercent
 * @property {number | null} maxAttempts
 * @property {number} questionCount
 * @property {number} totalPoints
 * @property {number} attemptsUsed
 * @property {number | null} attemptsLeft
 * @property {number | null} bestScorePercent
 * @property {boolean} passed
 * @property {number | null} inProgressAttemptId
 *
 * @typedef {Object} AttemptOption
 * @property {number} id
 * @property {string} text
 *
 * @typedef {Object} AttemptQuestion
 * @property {number} id
 * @property {string} text
 * @property {QuestionType} type
 * @property {number} points
 * @property {number} orderIndex
 * @property {Array<AttemptOption>} options
 *
 * @typedef {Object} QuizAttemptStart
 * @property {number} attemptId
 * @property {number} quizId
 * @property {string} title
 * @property {boolean} resumed
 * @property {string} startedAt
 * @property {Array<AttemptQuestion>} questions
 *
 * @typedef {Object} ReviewOption
 * @property {number} id
 * @property {string} text
 * @property {boolean} wasSelected
 * @property {boolean} isCorrect
 *
 * @typedef {Object} ReviewQuestion
 * @property {number} id
 * @property {string} text
 * @property {QuestionType} type
 * @property {number} points
 * @property {number} earnedPoints
 * @property {boolean} isCorrect
 * @property {Array<ReviewOption>} options
 *
 * @typedef {Object} QuizAttemptResult
 * @property {number} attemptId
 * @property {number} quizId
 * @property {number} courseId
 * @property {string} quizTitle
 * @property {number} passingScorePercent
 * @property {number} scorePercent
 * @property {number} earnedPoints
 * @property {number} totalPoints
 * @property {boolean} passed
 * @property {string} startedAt
 * @property {string} submittedAt
 * @property {Array<ReviewQuestion>} questions
 *
 * @typedef {Object} MyQuizAttemptItem
 * @property {number} id
 * @property {number} scorePercent
 * @property {number} earnedPoints
 * @property {number} totalPoints
 * @property {boolean} passed
 * @property {string} startedAt
 * @property {string | null} submittedAt
 *
 * @typedef {Object} MyQuizAttemptsResponse
 * @property {number} quizId
 * @property {number} passingScorePercent
 * @property {number | null} maxAttempts
 * @property {Array<MyQuizAttemptItem>} attempts
 *
 * @typedef {Object} Submission
 * @property {number} id
 * @property {number} assignmentId
 * @property {string | null} textContent
 * @property {string | null} linkUrl
 * @property {number | null} score
 * @property {number} maxScore
 * @property {string | null} feedback
 * @property {boolean} isLate
 * @property {string} submittedAt
 * @property {string | null} gradedAt
 *
 * @typedef {Object} StudentAssignmentSummary
 * @property {number} id
 * @property {number | null} moduleId
 * @property {string} title
 * @property {string | null} dueDate
 * @property {number} maxScore
 * @property {SubmissionStatus} status
 * @property {number | null} score
 * @property {boolean} isLate
 *
 * @typedef {Object} StudentAssignmentDetail
 * @property {number} id
 * @property {number} courseId
 * @property {number | null} moduleId
 * @property {string} title
 * @property {string} instructions
 * @property {string | null} dueDate
 * @property {number} maxScore
 * @property {SubmissionStatus} status
 * @property {Submission | null} mySubmission
 *
 * @typedef {Object} InstructorCourseListItem
 * @property {number} id
 * @property {string} title
 * @property {string} slug
 * @property {string} description
 * @property {string} category
 * @property {CourseLevel} level
 * @property {string | null} thumbnailUrl
 * @property {boolean} isPublished
 * @property {number} moduleCount
 * @property {number} lessonCount
 * @property {string} createdAt
 * @property {string} updatedAt
 *
 * @typedef {Object} InstructorLesson
 * @property {number} id
 * @property {string} title
 * @property {LessonType} type
 * @property {string | null} videoUrl
 * @property {string | null} content
 * @property {string | null} externalUrl
 * @property {number | null} durationMinutes
 * @property {number} orderIndex
 *
 * @typedef {Object} InstructorModule
 * @property {number} id
 * @property {string} title
 * @property {number} orderIndex
 * @property {Array<InstructorLesson>} lessons
 *
 * @typedef {Object} InstructorCourseDetail
 * @property {number} id
 * @property {string} title
 * @property {string} slug
 * @property {string} description
 * @property {string} category
 * @property {CourseLevel} level
 * @property {string | null} thumbnailUrl
 * @property {boolean} isPublished
 * @property {string} createdAt
 * @property {string} updatedAt
 * @property {Array<InstructorModule>} modules
 *
 * @typedef {Object} InstructorStudentProgress
 * @property {number} userId
 * @property {string} fullName
 * @property {string} email
 * @property {string} enrolledAt
 * @property {string | null} lastActivityAt
 * @property {number} completedLessons
 * @property {number} totalLessons
 * @property {number} progressPercent
 * @property {boolean} isCompleted
 * @property {string | null} completedAt
 *
 * @typedef {Object} InstructorQuizSummary
 * @property {number} id
 * @property {number} courseId
 * @property {number | null} moduleId
 * @property {string | null} moduleTitle
 * @property {string} title
 * @property {string | null} description
 * @property {number} passingScorePercent
 * @property {number | null} maxAttempts
 * @property {boolean} isPublished
 * @property {boolean} isLocked
 * @property {number} attemptCount
 * @property {number} questionCount
 * @property {number} totalPoints
 * @property {string} createdAt
 * @property {string} updatedAt
 *
 * @typedef {Object} AdminQuestionOption
 * @property {number} id
 * @property {string} text
 * @property {boolean} isCorrect
 *
 * @typedef {Object} AdminQuestion
 * @property {number} id
 * @property {string} text
 * @property {QuestionType} type
 * @property {number} points
 * @property {number} orderIndex
 * @property {Array<AdminQuestionOption>} options
 *
 * @typedef {Object} InstructorQuizDetail
 * @property {number} id
 * @property {number} courseId
 * @property {number | null} moduleId
 * @property {string | null} moduleTitle
 * @property {string} title
 * @property {string | null} description
 * @property {number} passingScorePercent
 * @property {number | null} maxAttempts
 * @property {boolean} isPublished
 * @property {boolean} isLocked
 * @property {number} attemptCount
 * @property {number} totalPoints
 * @property {string} createdAt
 * @property {string} updatedAt
 * @property {Array<AdminQuestion>} questions
 *
 * @typedef {Object} InstructorQuizResultRow
 * @property {number} userId
 * @property {string} fullName
 * @property {string} email
 * @property {number} attemptsCount
 * @property {number} bestScorePercent
 * @property {boolean} passed
 * @property {string | null} lastSubmittedAt
 *
 * @typedef {Object} InstructorAssignmentSummary
 * @property {number} id
 * @property {number} courseId
 * @property {number | null} moduleId
 * @property {string | null} moduleTitle
 * @property {string} title
 * @property {string} instructions
 * @property {string | null} dueDate
 * @property {number} maxScore
 * @property {boolean} isPublished
 * @property {number} submissionCount
 * @property {number} gradedCount
 * @property {string} createdAt
 * @property {string} updatedAt
 *
 * @typedef {Object} InstructorSubmissionRow
 * @property {number} submissionId
 * @property {number} userId
 * @property {string} fullName
 * @property {string} email
 * @property {string | null} textContent
 * @property {string | null} linkUrl
 * @property {boolean} isLate
 * @property {number | null} score
 * @property {string | null} feedback
 * @property {string} submittedAt
 * @property {string | null} gradedAt
 *
 * @typedef {Object} AdminTopCourse
 * @property {number} courseId
 * @property {string} title
 * @property {string} slug
 * @property {number} enrollmentCount
 *
 * @typedef {Object} AdminStats
 * @property {number} totalUsers
 * @property {number} students
 * @property {number} instructors
 * @property {number} admins
 * @property {number} inactiveUsers
 * @property {number} newUsersLast7Days
 * @property {number} totalCourses
 * @property {number} publishedCourses
 * @property {number} draftCourses
 * @property {number} totalLessons
 * @property {number} totalQuizzes
 * @property {number} totalAssignments
 * @property {number} totalEnrollments
 * @property {number} enrollmentsLast7Days
 * @property {number} quizAttemptsSubmitted
 * @property {number} totalSubmissions
 * @property {number} gradedSubmissions
 * @property {Array<AdminTopCourse>} topCourses
 *
 * @typedef {Object} AdminUserRow
 * @property {number} id
 * @property {string} fullName
 * @property {string} email
 * @property {UserRole} role
 * @property {boolean} isActive
 * @property {number} coursesCount
 * @property {number} enrollmentsCount
 * @property {string} createdAt
 *
 * @typedef {Object} AdminCourseRow
 * @property {number} id
 * @property {string} title
 * @property {string} slug
 * @property {string} category
 * @property {CourseLevel} level
 * @property {boolean} isPublished
 * @property {number} instructorId
 * @property {string} instructorName
 * @property {number} enrollmentCount
 * @property {number} lessonCount
 * @property {string} createdAt
 * @property {string} updatedAt
 */

export {};
