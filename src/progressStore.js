import { PRACTICAL_LABS_FR } from './practicalDataFr.js';
import { DAY_QUIZZES_FR } from './quizDataFr.js';
import { K8S_COURSE_FR, JENKINS_COURSE_FR } from './addendumDataFr.js';
import { ONPREM_TUTORIALS_FR } from './onpremTutorialsFr.js';
import { WAR_ROOM_INCIDENTS_FR } from './warRoomDataFr.js';
import { CAPSTONE_E2E_FR } from './capstoneDataFr.js';
import { IAC_SQL_WORKSHOP_FR } from './iacSqlDataFr.js';
import { ORAL_SCENARIOS_FR, TRAINER_RUNBOOK_FR } from './oralTrainerDataFr.js';

function safeJson(key) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || '{}');
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

export function notifyProgressUpdated() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('bootcamp:progress-updated'));
  }
}

export function computeBootcampProgress() {
  const ubuntuSteps = safeJson('cicd-ubuntu-tp-steps');
  const warRoomState = safeJson('bootcamp_warroom_v1');
  const capstoneState = safeJson('bootcamp_capstone_e2e_v1');
  const k8sSteps = safeJson('cicd-k8s-tp-steps');
  const jenkinsSteps = safeJson('cicd-jenkins-tp-steps');
  const iacSqlSteps = safeJson('cicd-iac-sql-tp-steps');
  const oralPrep = safeJson('bootcamp_oral_prep_v1');
  const oralRubric = safeJson('bootcamp_oral_rubric_v1');

  const dayIds = ['day-01', 'day-02', 'day-03', 'day-04', 'day-05'];
  let totalLabDone = 0;
  let totalLabSteps = 0;
  let totalQuizCorrect = 0;
  let totalQuizAnswered = 0;
  let totalQuizQuestions = 0;

  const days = dayIds.map((dayId, idx) => {
    const lab = PRACTICAL_LABS_FR[dayId];
    const quiz = DAY_QUIZZES_FR[dayId];
    const quizAnswers = safeJson(`bootcamp_quiz_${dayId}`);

    const labSteps = lab?.steps || [];
    const labDone = labSteps.filter((s) => Boolean(ubuntuSteps[s.id])).length;
    const labTotal = labSteps.length;

    const qList = quiz?.questions || [];
    const quizAnswered = qList.filter((q) => quizAnswers[q.id] !== undefined).length;
    const quizCorrect = qList.filter((q) => quizAnswers[q.id] === q.correctIndex).length;
    const quizTotal = qList.length;
    const passingScore = quiz?.passingScore ?? (quizTotal > 0 ? Math.ceil(quizTotal * 0.8) : 10);
    const quizPassed = quizTotal > 0 && quizAnswered === quizTotal && quizCorrect >= passingScore;

    totalLabDone += labDone;
    totalLabSteps += labTotal;
    totalQuizCorrect += quizCorrect;
    totalQuizAnswered += quizAnswered;
    totalQuizQuestions += quizTotal;

    return {
      dayId,
      dayNumber: idx + 1,
      labDone,
      labTotal,
      labComplete: labTotal > 0 && labDone === labTotal,
      quizAnswered,
      quizCorrect,
      quizTotal,
      passingScore,
      quizPassed,
      dayCertified: labTotal > 0 && labDone === labTotal && quizPassed,
    };
  });

  // War Room SRE (12 two-stage incidents = 24 diagnostic/remediation points)
  let warRoomAttempted = 0;
  let warRoomSolved = 0;
  let warRoomPoints = 0;
  const warRoomMaxPoints = WAR_ROOM_INCIDENTS_FR.length * 2;

  for (const inc of WAR_ROOM_INCIDENTS_FR) {
    const entry = warRoomState[inc.id];
    if (entry && (entry.rc !== undefined || entry.ac !== undefined)) {
      warRoomAttempted += 1;
    }
    const rcOk = entry?.rc === inc.correctRootCause;
    const acOk = entry?.ac === inc.correctAction;
    if (rcOk) warRoomPoints += 1;
    if (acOk) warRoomPoints += 1;
    if (rcOk && acOk) warRoomSolved += 1;
  }

  // Addendum Workshops (Minikube + Jenkins + OpenTofu/SQL + 6 On-Premise Tutorials)
  const allIacSqlSteps = [
    ...(IAC_SQL_WORKSHOP_FR.tofuSteps || []),
    ...(IAC_SQL_WORKSHOP_FR.sqlSteps || []),
  ];
  const addendumLabs = [
    {
      id: 'add-k8s',
      label: 'Kubernetes Local (Minikube)',
      tab: 'add-k8s',
      done: K8S_COURSE_FR.minikubeSteps.filter((s) => Boolean(k8sSteps[s.id])).length,
      total: K8S_COURSE_FR.minikubeSteps.length,
    },
    {
      id: 'add-jenkins',
      label: 'Jenkins LTS & Jenkinsfile',
      tab: 'add-jenkins',
      done: JENKINS_COURSE_FR.steps.filter((s) => Boolean(jenkinsSteps[s.id])).length,
      total: JENKINS_COURSE_FR.steps.length,
    },
    {
      id: 'add-iac-sql',
      label: 'OpenTofu (IaC) & Migrations SQL Zero-Downtime',
      tab: 'add-iac-sql',
      done: allIacSqlSteps.filter((s) => Boolean(iacSqlSteps[s.id])).length,
      total: allIacSqlSteps.length,
    },
    ...ONPREM_TUTORIALS_FR.map((tut) => {
      const doneMap = safeJson(`bootcamp_onprem_${tut.id}_done`);
      return {
        id: `onprem-${tut.id}`,
        label: `On-Premise : ${tut.tabLabel}`,
        tab: 'add-onprem',
        subTab: tut.id,
        done: tut.steps.filter((s) => Boolean(doneMap[s.id])).length,
        total: tut.steps.length,
      };
    }),
  ];

  const addendumDone = addendumLabs.reduce((a, b) => a + b.done, 0);
  const addendumTotal = addendumLabs.reduce((a, b) => a + b.total, 0);

  const capstoneDone = CAPSTONE_E2E_FR.phases.filter((p) => Boolean(capstoneState[p.id])).length;
  const capstoneTotal = CAPSTONE_E2E_FR.phases.length;

  // Oral Senior (25 architecture/SRE scenarios) + Jury Grading Rubric (/20)
  const oralMastered = ORAL_SCENARIOS_FR.filter((sc) => Boolean(oralPrep[sc.id])).length;
  const oralTotal = ORAL_SCENARIOS_FR.length;

  let oralRubricEarned = 0;
  let oralRubricMax = 0;
  let oralRubricAnswered = 0;
  let oralRubricEliminatoire = false;
  const rubricList = TRAINER_RUNBOOK_FR.gradingRubric || [];
  rubricList.forEach((row, idx) => {
    oralRubricMax += row.bareme;
    const val = oralRubric[idx];
    if (typeof val === 'number') {
      oralRubricAnswered += 1;
      oralRubricEarned += val;
      if (row.eliminatoire && val === 0) {
        oralRubricEliminatoire = true;
      }
    }
  });
  const oralRubricPassed =
    rubricList.length > 0 &&
    oralRubricAnswered === rubricList.length &&
    oralRubricEarned >= 16 &&
    !oralRubricEliminatoire;

  // Core 5-Day Certification readiness: Labs (44) + Quizzes (60) + Capstone E2E (10) + War Room (24 pts) = 138 core points
  const coreEarned = totalLabDone + totalQuizCorrect + capstoneDone + warRoomPoints;
  const coreMax = totalLabSteps + totalQuizQuestions + capstoneTotal + warRoomMaxPoints;
  const corePct = coreMax > 0 ? Math.round((coreEarned / coreMax) * 100) : 0;

  return {
    days,
    ByDay: Object.fromEntries(days.map((d) => [d.dayId, d])),
    totalLabDone,
    totalLabSteps,
    totalQuizCorrect,
    totalQuizAnswered,
    totalQuizQuestions,
    warRoomAttempted,
    warRoomSolved,
    warRoomTotal: WAR_ROOM_INCIDENTS_FR.length,
    warRoomPoints,
    warRoomMaxPoints,
    addendumLabs,
    addendumDone,
    addendumTotal,
    capstoneDone,
    capstoneTotal,
    oralMastered,
    oralTotal,
    oralRubricEarned,
    oralRubricMax,
    oralRubricAnswered,
    oralRubricEliminatoire,
    oralRubricPassed,
    coreEarned,
    coreMax,
    corePct,
    certified: corePct >= 80,
  };
}
