export interface ExperimentSpec {
  id: number;
  shortTitle: string;
  fullTitle: string;
  aim: string;
  tools: string;
  theory: string;
  figureTitle: string;
  procedure: Array<{ step: number; text: string }>;
  deliverables: string;
  observations: string[];
  result: string;
}

export const COURSE_OUTCOMES = [
  'CO1: Define and analyse the basic components of a software project.',
  'CO2: Describe and compare functional and non-functional requirements.',
  'CO3: Understand and implement software testing concepts.',
  'CO4: Compare software process models and examine their use in software development.',
  'CO5: Classify software risks and evaluate software measurement.',
  'CO6: Measure quality control and evaluate software quality.',
];

export const CORE_MODULES = [
  { module: 'Authentication & profile', responsibilities: 'Login, role checking, profile display, password reset workflow' },
  { module: 'Examination setup', responsibilities: 'Create session, define dates, courses, paper catalogue, fee and deadline' },
  { module: 'Eligibility validation', responsibilities: 'Check active student status, dues/holds, semester and permitted papers' },
  { module: 'Paper selection', responsibilities: 'Display eligible papers and validate selection rules' },
  { module: 'Fee & payment', responsibilities: 'Calculate fee, initiate payment, verify transaction and record status' },
  { module: 'Registration management', responsibilities: 'Submit, confirm, view, cancel/correct where policy permits' },
  { module: 'Reports & audit', responsibilities: 'Registration lists, payment reconciliation, exception reports and audit trail' },
];

const STD_TOOLS =
  'StarUML / ArgoUML / draw.io, PlantUML, MS Project or GanttProject, Git and GitHub, Python 3 with unittest, MS Word or equivalent. Use only synthetic student and payment data for laboratory exercises.';

export const EXPERIMENTS: ExperimentSpec[] = [
  {
    id: 1,
    shortTitle: 'Problem Analysis',
    fullTitle: 'Experiment 1: Problem Analysis',
    aim: 'To analyse the Online Exam Registration problem and define its objectives, scope, stakeholders and infrastructure.',
    tools: STD_TOOLS,
    theory:
      'Manual examination registration may involve paper forms, queues, repeated data entry and delayed confirmation. OERS centralises the workflow. It must preserve correctness of eligibility, selected papers, fees and payment status. The system boundary includes student-facing registration, examination-cell configuration and payment-gateway communication; it excludes examination delivery and evaluation.',
    figureTitle: 'Context diagram',
    procedure: [
      { step: 1, text: 'Identify current registration activities and pain points.' },
      { step: 2, text: 'List stakeholders and their expectations.' },
      { step: 3, text: 'Define objectives, in-scope functions and exclusions.' },
      { step: 4, text: 'Identify assumptions, constraints, hardware, software and connectivity needs.' },
      { step: 5, text: 'Draw the context diagram and validate it with stakeholders.' },
    ],
    deliverables:
      'Problem statement, stakeholder list, scope statement, objectives, assumptions, infrastructure list and context diagram.',
    observations: [
      'Student can register only during the configured window.',
      'Duplicate registration for the same exam session is prevented.',
      'Payment status must be verified before final confirmation.',
      'Staff can generate programme-wise and paper-wise registration reports.',
    ],
    result:
      'The problem analysis activity for the Online Exam Registration System was carried out and the required artefacts were prepared.',
  },
  {
    id: 2,
    shortTitle: 'Project Planning & COCOMO',
    fullTitle: 'Experiment 2: Project Planning',
    aim: 'To prepare a WBS, schedule and approximate effort estimate for OERS.',
    tools: STD_TOOLS,
    theory:
      'Project planning decomposes work into manageable activities, sequences dependencies and estimates resources. A Gantt chart represents activities against time. Basic COCOMO estimates effort from estimated size in KLOC. For an organic project, E = 2.4 × (KLOC)^1.05 person-months; T = 2.5 × E^0.38 months; average staff = E/T. These are approximate model outputs, not a substitute for institutional project estimation.',
    figureTitle: 'WBS',
    procedure: [
      { step: 6, text: 'Create a WBS covering initiation, requirements, design, development, testing and deployment.' },
      { step: 7, text: 'Break each work package into activities and assign durations.' },
      { step: 8, text: 'Identify dependencies and prepare a Gantt chart in MS Project or GanttProject.' },
      { step: 9, text: 'Assume a preliminary size of 5 KLOC and calculate basic organic COCOMO effort, schedule and average staffing.' },
      { step: 10, text: 'Record assumptions and revise estimates after design.' },
    ],
    deliverables: 'WBS, Gantt chart, milestone list, COCOMO calculation sheet and resource estimate.',
    observations: [
      'For 5 KLOC, E = 2.4 × 5^1.05 ≈ 12.8 person-months.',
      'T = 2.5 × 12.8^0.38 ≈ 6.6 months.',
      'Average staff ≈ 12.8/6.6 ≈ 1.9 persons.',
      'The estimate is illustrative and must be refined using actual scope and complexity.',
    ],
    result:
      'The project planning activity for the Online Exam Registration System was carried out and the required artefacts were prepared.',
  },
  {
    id: 3,
    shortTitle: 'Phases & Deliverables',
    fullTitle: 'Experiment 3: Project Phases and Deliverables',
    aim: 'To identify the phases, modules and deliverables of the OERS project.',
    tools: STD_TOOLS,
    theory:
      'A software project moves through related phases: requirements, design, implementation, verification, deployment and maintenance. Each phase produces a reviewable deliverable. Iteration may occur when defects or changed policies require earlier artefacts to be revisited.',
    figureTitle: 'SDLC phases',
    procedure: [
      { step: 11, text: 'Map OERS work to the software development life cycle.' },
      { step: 12, text: 'List the modules and their responsibilities.' },
      { step: 13, text: 'For each phase, define inputs, activities, outputs and approval criteria.' },
      { step: 14, text: 'Identify dependencies among modules, especially eligibility, registration and payment.' },
      { step: 15, text: 'Prepare a deliverable acceptance checklist.' },
    ],
    deliverables: 'Phase-wise deliverable matrix, module list, dependency map and SDLC diagram.',
    observations: [
      'Requirements: approved SRS and use cases.',
      'Design: architecture, ER model and UML diagrams.',
      'Implementation: tested modules and source code.',
      'Testing: test cases, defect log and test summary.',
      'Deployment: release package, user guide and training record.',
    ],
    result:
      'The project phases and deliverables activity for the Online Exam Registration System was carried out and the required artefacts were prepared.',
  },
  {
    id: 4,
    shortTitle: 'FR & NFR Requirements',
    fullTitle: 'Experiment 4: Functional and Non-functional Requirements',
    aim: 'To identify, classify and document OERS functional and non-functional requirements.',
    tools: STD_TOOLS,
    theory:
      'Functional requirements describe services the system must provide. Non-functional requirements describe quality constraints such as security, performance, usability, reliability and availability. Requirements should be clear, measurable, consistent, traceable and testable.',
    figureTitle: 'Requirements workflow',
    procedure: [
      { step: 16, text: 'Interview students, examination staff and administrators or review approved examination rules.' },
      { step: 17, text: 'Write functional requirements using unique IDs.' },
      { step: 18, text: 'Write measurable non-functional requirements.' },
      { step: 19, text: 'Prioritise requirements and identify constraints/dependencies.' },
      { step: 20, text: 'Review each requirement for ambiguity and testability.' },
    ],
    deliverables: 'Requirements catalogue and prioritised FR/NFR table.',
    observations: [
      'FR-01: The system shall authenticate a student using institutional credentials.',
      'FR-02: The system shall display examination sessions open for registration.',
      'FR-03: The system shall validate semester, programme and academic eligibility.',
      "FR-04: The system shall display only papers offered to the student's cohort.",
      'FR-05: The system shall calculate the payable fee using configured rules.',
      'FR-06: The system shall confirm registration only after verified payment or an approved fee-waiver workflow.',
      'NFR-01 Security: role-based access and secure transport shall be used.',
      'NFR-02 Performance: 95% of normal catalogue requests should complete within 3 seconds under the agreed test load.',
      'NFR-03 Availability: service target shall be defined by the institution for the registration window.',
      'NFR-04 Usability: a student should complete standard registration with clear validation messages.',
      'NFR-05 Auditability: important changes and payment status updates shall be logged.',
    ],
    result:
      'The functional and non-functional requirements activity for the Online Exam Registration System was carried out and the required artefacts were prepared.',
  },
  {
    id: 5,
    shortTitle: 'Data Modelling (ER)',
    fullTitle: 'Experiment 5: Data Modelling',
    aim: 'To construct an ER model and data dictionary for OERS.',
    tools: STD_TOOLS,
    theory:
      'An ER model describes entities, attributes, keys and relationships. The database should distinguish an examination session from the papers offered in that session. A registration header records the student and session; registration details record selected papers; payment records retain gateway references and statuses. Referential integrity prevents orphan records.',
    figureTitle: 'ER model',
    procedure: [
      { step: 21, text: 'Identify entities: Student, ExamSession, Paper, ExamPaper, Registration, RegistrationDetail, Payment and StaffUser.' },
      { step: 22, text: 'Choose primary and foreign keys.' },
      { step: 23, text: 'Define relationships and cardinalities.' },
      { step: 24, text: 'Prepare the ER diagram and data dictionary.' },
      { step: 25, text: 'Check normalization, uniqueness and referential integrity.' },
    ],
    deliverables: 'ER diagram, data dictionary, relationship/cardinality list and sample relational schema.',
    observations: [
      'STUDENT(student_id PK, roll_no UNIQUE, name, programme, semester, status)',
      'EXAM_SESSION(exam_id PK, session_name, start_date, end_date, deadline, status)',
      'PAPER(paper_id PK, paper_code UNIQUE, title, credits)',
      'EXAM_PAPER(offering_id PK, exam_id FK, paper_id FK, fee, cohort_rule)',
      'REGISTRATION(registration_id PK, student_id FK, exam_id FK, status, created_at, UNIQUE(student_id, exam_id))',
      'REGISTRATION_DETAIL(detail_id PK, registration_id FK, offering_id FK)',
      'PAYMENT(payment_id PK, registration_id FK, amount, gateway_ref UNIQUE, status, paid_at)',
    ],
    result:
      'The data modelling activity for the Online Exam Registration System was carried out and the required artefacts were prepared.',
  },
  {
    id: 6,
    shortTitle: 'Use Case Modelling',
    fullTitle: 'Experiment 6: Use Case Modelling',
    aim: 'To model OERS actors and their interactions using a use case diagram.',
    tools: STD_TOOLS,
    theory:
      'Use case modelling captures externally visible system behaviour. Actors represent roles or external systems. A use case represents a goal, such as registering for an exam or configuring an exam session. The use case boundary distinguishes system functionality from external responsibilities.',
    figureTitle: 'Use case diagram',
    procedure: [
      { step: 26, text: 'Identify primary and supporting actors.' },
      { step: 27, text: 'List actor goals and convert them into use cases.' },
      { step: 28, text: 'Draw the system boundary and connect actors to use cases.' },
      { step: 29, text: 'Use include/extend only when the relationship is justified.' },
      { step: 30, text: 'Write detailed use case descriptions for student registration and exam setup.' },
    ],
    deliverables: 'Use case diagram and at least two fully dressed use case descriptions.',
    observations: [
      'Use Case: Register for Examination. Primary actor: Student. Preconditions: authenticated; registration window open. Main flow: select session, validate eligibility, choose papers, review fee, pay, verify response, save registration, display acknowledgement.',
      'Use Case: Configure Examination. Primary actor: Examination Cell Staff. Preconditions: authorised staff login. Main flow: create session, set dates/deadline, configure paper offerings and fees, publish session.',
    ],
    result:
      'The use case modelling activity for the Online Exam Registration System was carried out and the required artefacts were prepared.',
  },
  {
    id: 7,
    shortTitle: 'Activity Flowchart',
    fullTitle: 'Experiment 7: Activity Diagram / Flowchart',
    aim: 'To represent the control flow of online examination registration.',
    tools: STD_TOOLS,
    theory:
      'An activity diagram shows actions, decisions, branching and flow from start to end. The registration workflow includes login, eligibility checks, registration-window validation, paper selection, fee calculation and payment verification. A final confirmation must not be generated merely because a payment request was initiated; the result must be verified.',
    figureTitle: 'Activity flow',
    procedure: [
      { step: 31, text: 'Start with the student login action.' },
      { step: 32, text: 'Add eligibility and registration-window decisions.' },
      { step: 33, text: 'Show paper selection and validation.' },
      { step: 34, text: 'Add fee calculation and payment initiation.' },
      { step: 35, text: 'Add a payment verification decision with success and failure branches.' },
      { step: 36, text: 'Show persistence of registration and acknowledgement generation.' },
    ],
    deliverables: 'Activity diagram, flowchart and explanation of alternate paths.',
    observations: [
      'Successful path: Login → eligibility valid → window open → select papers → selection valid → calculate fee → payment verified → save registration → issue acknowledgement.',
      'Failure paths: ineligible student, closed window, invalid selection or failed/pending payment. Each path displays a clear message and does not create a falsely confirmed registration.',
    ],
    result:
      'The activity diagram / flowchart activity for the Online Exam Registration System was carried out and the required artefacts were prepared.',
  },
  {
    id: 8,
    shortTitle: 'Class Diagram & Interfaces',
    fullTitle: 'Experiment 8: Class Diagram and Interfaces',
    aim: 'To design the static structure of OERS using classes, attributes, operations and interfaces.',
    tools: STD_TOOLS,
    theory:
      'A class diagram describes the static structure of a system. Classes encapsulate data and behaviour. Inheritance can represent common user properties; associations represent relationships. Interfaces define service contracts such as eligibility checking and payment verification, allowing implementations to be replaced or tested independently.',
    figureTitle: 'Class diagram',
    procedure: [
      { step: 37, text: 'Identify candidate classes from the requirements and data model.' },
      { step: 38, text: 'Assign attributes and operations to each class.' },
      { step: 39, text: 'Identify inheritance and associations with multiplicity.' },
      { step: 40, text: 'Define interfaces for eligibility and payment gateway operations.' },
      { step: 41, text: 'Review cohesion, coupling and responsibility allocation.' },
    ],
    deliverables: 'UML class diagram and brief class responsibility descriptions.',
    observations: [
      'User: common identity and authentication behaviour.',
      'Student: programme, semester and registration actions.',
      'ExamSession: dates, deadline and publication status.',
      'Paper and ExamPaper: paper details and session offering.',
      'Registration: status, selected offerings and total fee.',
      'Payment: amount, gateway reference and payment status.',
      'EligibilityService interface: checkStudent() and validatePaperSet().',
      'PaymentGateway interface: initiatePayment() and verifyPayment().',
    ],
    result:
      'The class diagram and interfaces activity for the Online Exam Registration System was carried out and the required artefacts were prepared.',
  },
  {
    id: 9,
    shortTitle: 'Sequence Diagram',
    fullTitle: 'Experiment 9: Sequence Diagram',
    aim: 'To model the time-ordered messages exchanged during exam registration.',
    tools: STD_TOOLS,
    theory:
      'A sequence diagram represents interactions between participants over time. Lifelines represent objects or services, and messages represent calls or responses. The diagram should show validation before payment and verified payment before registration confirmation. An alternate payment-failure path should be documented.',
    figureTitle: 'Sequence diagram',
    procedure: [
      { step: 42, text: 'Select one scenario: successful student registration.' },
      { step: 43, text: 'Identify participants: Student, Web UI, EligibilityService, Database and PaymentGateway.' },
      { step: 44, text: 'Arrange lifelines from left to right.' },
      { step: 45, text: 'Add request and response messages in chronological order.' },
      { step: 46, text: 'Add alternate fragments or notes for failed/pending payment.' },
    ],
    deliverables: 'Sequence diagram and message-by-message explanation.',
    observations: [
      'Student submits selected papers.',
      'UI requests eligibility validation.',
      'Service reads student and exam data from database.',
      'Service validates paper selection and calculates fee.',
      'UI/service initiates payment with gateway.',
      'Gateway returns transaction status.',
      'Service verifies the response and saves registration/payment records.',
      'UI displays acknowledgement only after successful confirmation.',
    ],
    result:
      'The sequence diagram activity for the Online Exam Registration System was carried out and the required artefacts were prepared.',
  },
  {
    id: 10,
    shortTitle: 'Prototype Model',
    fullTitle: 'Experiment 10: Prototype Model',
    aim: 'To create and evaluate a prototype of the OERS user interface.',
    tools: STD_TOOLS,
    theory:
      'Prototyping helps stakeholders evaluate screen layout and workflow before full implementation. A low-fidelity prototype may use paper sketches; a high-fidelity prototype may use HTML/CSS or a design tool. Feedback is used to refine navigation, labels, validation and accessibility.',
    figureTitle: 'Prototype cycle',
    procedure: [
      { step: 47, text: 'Identify screens: login, dashboard, exam schedule, paper selection, fee summary, payment status and acknowledgement.' },
      { step: 48, text: 'Prepare wireframes for the main student journey.' },
      { step: 49, text: 'Create a clickable or HTML prototype.' },
      { step: 50, text: 'Ask representative users to perform common tasks.' },
      { step: 51, text: 'Record feedback and revise the prototype.' },
    ],
    deliverables: 'Wireframes or clickable prototype, feedback sheet and revised screen flow.',
    observations: [
      'The student dashboard should clearly show open sessions and deadlines.',
      'Paper selection should display code, title, credits and fee.',
      'The review page should show selected papers and total fee before payment.',
      'Payment status should distinguish successful, failed and pending.',
      'The acknowledgement should show registration ID, session and selected papers.',
    ],
    result:
      'The prototype model activity for the Online Exam Registration System was carried out and the required artefacts were prepared.',
  },
  {
    id: 11,
    shortTitle: 'SRS, Design & Test Plan',
    fullTitle: 'Experiment 11: SRS, Design Document and Test Plan',
    aim: 'To prepare the principal project documents for OERS.',
    tools: STD_TOOLS,
    theory:
      'The SRS records agreed requirements and constraints. The software design document explains architecture, components, database and interfaces. A test plan defines scope, strategy, resources, environment, entry/exit criteria and responsibilities. Traceability links requirements to design elements and test cases.',
    figureTitle: 'Documentation traceability',
    procedure: [
      { step: 52, text: 'Prepare SRS sections: introduction, overall description, interfaces, functional requirements, NFRs, constraints and acceptance criteria.' },
      { step: 53, text: 'Prepare design sections: architecture, modules, database, interface and security design.' },
      { step: 54, text: 'Prepare test plan with scope, approach, test environment, roles, schedule and risks.' },
      { step: 55, text: 'Create requirement-to-test traceability matrix.' },
      { step: 56, text: 'Review documents for consistency and version them.' },
    ],
    deliverables: 'SRS, software design document, test plan and traceability matrix.',
    observations: [
      'Example traceability: FR-03 eligibility validation → EligibilityService → TC-ELIG-01 valid student; TC-ELIG-02 inactive student.',
      'FR-05 fee calculation → FeeService → TC-FEE-01 standard fee; TC-FEE-02 late fee rule if institution uses one.',
      'FR-06 payment confirmation → PaymentService → TC-PAY-01 success; TC-PAY-02 failure; TC-PAY-03 pending.',
    ],
    result:
      'The SRS, design document and test plan activity for the Online Exam Registration System was carried out and the required artefacts were prepared.',
  },
  {
    id: 12,
    shortTitle: 'Git SCM',
    fullTitle: 'Experiment 12: Software Configuration Management using Git',
    aim: 'To manage OERS source code and project documents using Git.',
    tools: STD_TOOLS,
    theory:
      'Software Configuration Management controls changes to source code, diagrams, requirements and test artefacts. Git records snapshots as commits and supports branching and collaboration. A remote repository enables team sharing. Secrets such as passwords, API keys and payment credentials must never be committed.',
    figureTitle: 'Git workflow',
    procedure: [
      { step: 57, text: 'Create a repository for the OERS project.' },
      { step: 58, text: 'Add source files, diagrams, SRS and test artefacts.' },
      { step: 59, text: 'Create a .gitignore file for virtual environments, secrets and generated files.' },
      { step: 60, text: 'Commit a baseline version with a meaningful message.' },
      { step: 61, text: 'Create a feature branch, make a change, commit and merge it.' },
      { step: 62, text: 'Push to a remote repository and document the workflow.' },
    ],
    deliverables: 'Git repository, commit history, branch/merge evidence and README.',
    observations: [
      'git init',
      'git status',
      'git add .',
      'git commit -m "Add initial OERS requirements and design"',
      'git branch feature/registration',
      'git checkout feature/registration',
      'git push -u origin feature/registration',
      'Never commit .env files, passwords, private keys or live gateway credentials.',
    ],
    result:
      'The software configuration management using Git activity for the Online Exam Registration System was carried out and the required artefacts were prepared.',
  },
  {
    id: 13,
    shortTitle: 'Risk Management (RMMM)',
    fullTitle: 'Experiment 13: Risk Management and RMMM',
    aim: 'To identify, analyse, prioritise and plan responses to OERS project risks.',
    tools: STD_TOOLS,
    theory:
      'Risk management is a continuous activity. Risks are assessed by likelihood and impact, prioritised, assigned an owner and monitored. RMMM means Risk Mitigation, Monitoring and Management. Mitigation reduces probability/impact; monitoring tracks indicators; management defines contingency action if the risk occurs.',
    figureTitle: 'Risk cycle',
    procedure: [
      { step: 63, text: 'Identify technical, schedule, operational, security and external-service risks.' },
      { step: 64, text: 'Rate probability and impact using a consistent scale.' },
      { step: 65, text: 'Calculate a qualitative risk priority (for example, probability × impact).' },
      { step: 66, text: 'Assign an owner and mitigation, monitoring and contingency actions.' },
      { step: 67, text: 'Review the risk register at project milestones.' },
    ],
    deliverables: 'Risk register, priority ranking and RMMM plan.',
    observations: [
      'Payment gateway downtime: mitigate with retry/status reconciliation; monitor failure rate; contingency show pending and allow status enquiry.',
      'Incorrect eligibility data: reconcile with student records; monitor exception count; contingency route to authorised examination staff.',
      'Data breach: least privilege, secure transport and audit logs; monitor suspicious access; contingency incident response and credential rotation.',
      'Registration deadline overload: load testing and capacity planning; monitor response time; contingency queue requests or extend deadline only by authorised policy.',
    ],
    result:
      'The risk management and RMMM activity for the Online Exam Registration System was carried out and the required artefacts were prepared.',
  },
  {
    id: 14,
    shortTitle: 'CASE Tool: StarUML',
    fullTitle: 'Experiment 14: CASE Tool: StarUML',
    aim: 'To use a CASE tool to create, validate and export OERS UML diagrams.',
    tools: STD_TOOLS,
    theory:
      'Computer-Aided Software Engineering tools support modelling and documentation. StarUML can create use case, activity, class and sequence diagrams. Consistent naming, relationship direction, multiplicity and layout improve model readability. Diagrams should agree with the SRS and database design.',
    figureTitle: 'CASE tool workflow',
    procedure: [
      { step: 68, text: 'Create a new UML project in StarUML.' },
      { step: 69, text: 'Add a use case diagram and define actors and use cases.' },
      { step: 70, text: 'Create activity, class and sequence diagrams.' },
      { step: 71, text: 'Set relationship types, labels and multiplicities.' },
      { step: 72, text: 'Check diagram consistency and export images for the lab report.' },
    ],
    deliverables: 'StarUML project file and exported diagrams.',
    observations: [
      'Use case diagram identifies student, examination-cell staff, administrator and payment gateway.',
      'Class diagram contains Student, ExamSession, Paper, Registration and Payment.',
      'Activity diagram shows eligibility and payment decisions.',
      'Sequence diagram shows request, validation, gateway verification and acknowledgement.',
    ],
    result:
      'The CASE tool: StarUML activity for the Online Exam Registration System was carried out and the required artefacts were prepared.',
  },
  {
    id: 15,
    shortTitle: 'Software Testing (Live)',
    fullTitle: 'Experiment 15: Software Testing',
    aim: 'To design and execute unit, integration, white-box and black-box tests for OERS.',
    tools: STD_TOOLS,
    theory:
      'Unit testing checks individual functions. Integration testing checks interactions among modules and external services. White-box testing uses internal logic and control flow; cyclomatic complexity V(G)=E−N+2=P+1 estimates independent paths. Black-box techniques include equivalence partitioning and boundary-value analysis. Tests must cover success, invalid input and exceptional payment states.',
    figureTitle: 'Testing workflow',
    procedure: [
      { step: 73, text: 'Define test scope and environment using dummy student and payment data.' },
      { step: 74, text: 'Write unit tests for eligibility and fee calculation.' },
      { step: 75, text: 'Prepare integration tests for registration, database persistence and payment verification.' },
      { step: 76, text: 'Draw the control-flow graph for a decision-based function and calculate cyclomatic complexity.' },
      { step: 77, text: 'Apply equivalence partitioning and boundary-value analysis to registration deadline and paper-count rules.' },
      { step: 78, text: 'Record actual results, defects and retest evidence.' },
    ],
    deliverables: 'Test plan, test cases, test code, coverage evidence, defect log and test summary.',
    observations: [
      'Unit test: eligible student with valid programme/semester → True; inactive student → False.',
      'Fee calculation: 3 papers × ₹500 illustrative fee → ₹1500; fee must be read from configuration in a real system.',
      'Black-box boundary tests: registration at deadline, one instant after deadline; minimum and maximum allowed paper count; empty paper selection.',
      'Integration test: successful verified payment creates one registration and payment record; failed/pending payment must not mark registration as confirmed.',
      'White-box: identify all decision outcomes in eligibility validation and ensure each branch is executed.',
    ],
    result:
      'The software testing activity for the Online Exam Registration System was carried out and the required artefacts were prepared.',
  },
];

export const APPENDIX_A_SQL = `CREATE TABLE Student (
  student_id INT PRIMARY KEY,
  roll_no VARCHAR(30) UNIQUE NOT NULL,
  full_name VARCHAR(100) NOT NULL,
  programme VARCHAR(60) NOT NULL,
  semester INT NOT NULL,
  status VARCHAR(20) NOT NULL
);

CREATE TABLE ExamSession (
  exam_id INT PRIMARY KEY,
  session_name VARCHAR(80) NOT NULL,
  registration_deadline DATE NOT NULL,
  status VARCHAR(20) NOT NULL
);

CREATE TABLE Paper (
  paper_id INT PRIMARY KEY,
  paper_code VARCHAR(20) UNIQUE NOT NULL,
  title VARCHAR(120) NOT NULL,
  credits INT
);

CREATE TABLE ExamPaper (
  offering_id INT PRIMARY KEY,
  exam_id INT NOT NULL REFERENCES ExamSession(exam_id),
  paper_id INT NOT NULL REFERENCES Paper(paper_id),
  fee DECIMAL(10,2) NOT NULL,
  UNIQUE(exam_id, paper_id)
);

CREATE TABLE Registration (
  registration_id INT PRIMARY KEY,
  student_id INT NOT NULL REFERENCES Student(student_id),
  exam_id INT NOT NULL REFERENCES ExamSession(exam_id),
  status VARCHAR(20) NOT NULL,
  created_at TIMESTAMP NOT NULL,
  UNIQUE(student_id, exam_id)
);

CREATE TABLE RegistrationDetail (
  detail_id INT PRIMARY KEY,
  registration_id INT NOT NULL REFERENCES Registration(registration_id),
  offering_id INT NOT NULL REFERENCES ExamPaper(offering_id),
  UNIQUE(registration_id, offering_id)
);

CREATE TABLE Payment (
  payment_id INT PRIMARY KEY,
  registration_id INT NOT NULL REFERENCES Registration(registration_id),
  amount DECIMAL(10,2) NOT NULL,
  gateway_ref VARCHAR(100) UNIQUE,
  status VARCHAR(20) NOT NULL,
  paid_at TIMESTAMP
);`;

export const APPENDIX_C_PYTHON = `import unittest

def is_registration_open(today, deadline):
    return today <= deadline

def calculate_total_fee(selected_paper_fees):
    if not selected_paper_fees:
        raise ValueError("Select at least one paper")
    if any(fee < 0 for fee in selected_paper_fees):
        raise ValueError("Fee cannot be negative")
    return sum(selected_paper_fees)

class TestRegistrationRules(unittest.TestCase):
    def test_deadline_day_is_open(self):
        self.assertTrue(is_registration_open(10, 10))

    def test_after_deadline_is_closed(self):
        self.assertFalse(is_registration_open(11, 10))

    def test_total_fee(self):
        self.assertEqual(calculate_total_fee([500, 500, 750]), 1750)

    def test_empty_selection_rejected(self):
        with self.assertRaises(ValueError):
            calculate_total_fee([])

if __name__ == "__main__":
    unittest.main()`;

export const APPENDIX_D_CHECKLIST = [
  'Cover page with student name, roll number, batch and academic session.',
  'Aim, tools and theory for each experiment.',
  'Procedure with screenshots or handwritten steps as appropriate.',
  'All diagrams with titles, labels and readable relationships.',
  'Tables, sample data, calculations and test results.',
  'Result and answers to viva questions.',
  'Source files and version-control evidence where relevant.',
  'No real student personal data, passwords or payment credentials.',
];
