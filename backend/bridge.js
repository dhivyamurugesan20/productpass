// Keeps the frontend's localStorage copy in step with MySQL.
(function () {
  var KEY = 'productpass_db_v1';
  var write = Storage.prototype.setItem;
  var version, pending = null, busy = false;

  // Synchronous on purpose: the data must be in place before React starts.
  try {
    var xhr = new XMLHttpRequest();
    xhr.open('GET', '/api/state', false);
    xhr.send();
    if (xhr.status !== 200) throw new Error(xhr.status);
    var server = JSON.parse(xhr.responseText);
    version = server.version;
    if (version > 0) write.call(localStorage, KEY, JSON.stringify(server.state));
  } catch (e) {
    alert('Backend not reachable. Changes will NOT be saved to the database.');
    return;
  }

  function flush() {
    if (busy || pending === null) return;
    var body = pending;
    pending = null;
    busy = true;
    fetch('/api/state?version=' + version, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: body,
    }).then(function (res) {
      if (!res.ok) throw new Error(res.status);
      return res.json();
    }).then(function (saved) {
      version = saved.version;
      busy = false;
      flush();
    }).catch(function () {
      alert('Could not save to the database. The page will reload with the saved data.');
      location.reload();
    });
  }

  Storage.prototype.setItem = function (key, value) {
    write.call(this, key, value);
    if (this === localStorage && key === KEY) {
      pending = value;
      flush();
    }
  };

  // First run with data already in this browser: copy it to the database.
  var existing = localStorage.getItem(KEY);
  if (version === 0 && existing) {
    pending = existing;
    flush();
  }
})();
