// Kho lưu kiểu Mongo-rút-gọn, dùng khi KHÔNG có MONGODB_URI (dev local).
// healthRouter.js / spendRouter.js gọi đúng các hàm mongoose hay dùng (findOne, find,
// findOneAndUpdate, create, countDocuments, insertMany, updateOne, deleteOne) nên ở đây
// chỉ cần giả lập đúng tập con đó, lưu xuống 1 file JSON mỗi collection.
const fs = require("fs");
const path = require("path");

const match = (doc, filter) => Object.entries(filter || {}).every(([k, v]) => {
  if (v instanceof RegExp) return v.test(doc[k]);
  return doc[k] === v;
});

function collection(name) {
  const file = path.join(__dirname, `${name}.json`);
  let rows = null;
  let timer = null;
  const load = () => { if (!rows) { try { rows = JSON.parse(fs.readFileSync(file, "utf8")); } catch { rows = []; } } return rows; };
  const flush = () => {
    clearTimeout(timer);
    try { fs.writeFileSync(file + ".tmp", JSON.stringify(rows)); fs.renameSync(file + ".tmp", file); } catch (e) { console.error(`[fileStore:${name}] write failed:`, e.message); }
  };
  const save = () => { clearTimeout(timer); timer = setTimeout(flush, 300); };
  const wrap = (doc) => doc && Object.defineProperty(doc, "save", { value: async () => save(), enumerable: false, configurable: true });

  return {
    countDocuments: async (f) => load().filter(d => match(d, f)).length,
    insertMany: async (docs) => { load().push(...docs); save(); return docs; },
    create: async (doc) => { load().push(doc); save(); return wrap(doc); },
    findOne: async (f) => wrap(load().find(d => match(d, f)) || null),
    find: (f) => {
      const rowsMatched = load().filter(d => match(d, f));
      const api = {
        sort: (s) => {
          const [[k, dir]] = Object.entries(s || { createdAt: -1 });
          return Promise.resolve([...rowsMatched].sort((a, b) => (a[k] > b[k] ? 1 : a[k] < b[k] ? -1 : 0) * dir));
        },
        limit: () => api, // Mongoose cho .find().sort().limit(); ở file-mode dữ liệu vốn đã nhỏ, bỏ qua limit
        then: (res, rej) => Promise.resolve(rowsMatched).then(res, rej), // cho phép await trực tiếp find() không cần .sort()
      };
      return api;
    },
    findOneAndUpdate: async (f, payload) => {
      const list = load();
      let d = list.find(x => match(x, f));
      if (d) Object.assign(d, payload); else { d = { ...payload }; list.push(d); }
      save();
      return { ...d };
    },
    updateOne: async (f, patch) => { const d = load().find(x => match(x, f)); if (d) { Object.assign(d, patch); save(); } },
    deleteOne: async (f) => { const list = load(); const i = list.findIndex(d => match(d, f)); if (i >= 0) { list.splice(i, 1); save(); } },
  };
}

module.exports = { collection };
