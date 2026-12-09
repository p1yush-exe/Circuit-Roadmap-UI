/* CAO Lab: one place for "topic done" state (shared with the Quiz-2 page through caoq2.done).
   Board, question card, blueprint and list view all call setDone; listeners redraw. */
(function(){
"use strict";
const store = LAB.u.store;
let done = new Set(store.get("caoq2.done", []));
const fns = [];
LAB.progress = {
  isDone: id => done.has(id),
  list: () => [...done],
  count: ids => ids.filter(id => done.has(id)).length,
  setDone(id, on, src){
    on = !!on;
    if (done.has(id) === on) return;
    on ? done.add(id) : done.delete(id);
    store.set("caoq2.done", [...done]);
    fns.forEach(f => { try { f(id, on, src); } catch (e) { console.error(e); } });
  },
  toggle(id, src){ this.setDone(id, !done.has(id), src); },
  on(f){ fns.push(f); }
};
})();
