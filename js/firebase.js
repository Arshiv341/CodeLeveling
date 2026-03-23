// 🔥 Firebase Config
const firebaseConfig = {
  apiKey: "AIzaSyB__mg-4BaqYiyz5Ul_XfHPqBQk-gZrhYA",
  authDomain: "codeleveling-91eb1.firebaseapp.com",
  projectId: "codeleveling-91eb1",
  storageBucket: "codeleveling-91eb1.firebasestorage.app",
  messagingSenderId: "706476645046",
  appId: "1:706476645046:web:ef2b894ef69768f948e417"
};

// 🚀 Init
firebase.initializeApp(firebaseConfig);

// Services
const auth = firebase.auth();
const db = firebase.firestore();


// ================== RANK SYSTEM ==================
function getRankFromXP(xp) {
  if (xp >= 10000) return "S";
  if (xp >= 6000) return "A";
  if (xp >= 3000) return "B";
  if (xp >= 1500) return "C";
  if (xp >= 500) return "D";
  return "E";
}


// ================== XP UPDATE ==================
async function updateUserXP(uid, changeXP) {
  const ref = db.collection('users').doc(uid);
  const doc = await ref.get();

  if (!doc.exists) {
    throw new Error("User not found");
  }

  let user = doc.data();

  let newXP = (user.xp || 0) + changeXP;
  if (newXP < 0) newXP = 0;

  let newRank = getRankFromXP(newXP);

  await ref.update({
    xp: newXP,
    rank: newRank
  });

  return { xp: newXP, rank: newRank };
}


// ================== DAILY PENALTY ==================
async function applyDailyPenalty(uid) {
  const ref = db.collection('users').doc(uid);
  const doc = await ref.get();

  if (!doc.exists) return;

  let user = doc.data();
  const today = new Date().toDateString();

  // 🛑 S Rank → no penalty
  if (user.rank === "S") return;

  // 🛑 already applied today
  if (user.lastPenaltyDate === today) return;

  // ❌ Missed task
  if (user.lastTaskDate !== today) {
    let newXP = (user.xp || 0) - 500;
    if (newXP < 0) newXP = 0;

    await ref.update({
      xp: newXP,
      rank: getRankFromXP(newXP),
      lastPenaltyDate: today
    });

    console.log("⚠️ Penalty applied:", -500);
  }
}