const recordsReference = db.ref("records");

function subscribeToRecords(onChange, onError) {
  recordsReference.on(
    "value",
    (snapshot) => {
      const records = [];

      snapshot.forEach((childSnapshot) => {
        records.push({
          id: childSnapshot.key,
          ...childSnapshot.val()
        });
      });

      records.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
      onChange(records);
    },
    onError
  );
}

async function addRecord(record) {
  const newRecordReference = recordsReference.push();
  await newRecordReference.set({
    ...record,
    createdAt: firebase.database.ServerValue.TIMESTAMP,
    updatedAt: firebase.database.ServerValue.TIMESTAMP
  });
  return newRecordReference.key;
}

async function updateRecord(id, record) {
  if (!id) {
    throw new Error("Nedostaje ID zapisa za uređivanje.");
  }

  await recordsReference.child(id).update({
    ...record,
    updatedAt: firebase.database.ServerValue.TIMESTAMP
  });
}

async function deleteRecord(id) {
  if (!id) {
    throw new Error("Nedostaje ID zapisa za brisanje.");
  }

  await recordsReference.child(id).remove();
}
