import mongoose from "mongoose";

type CounterDoc = { _id: string; seq: number };

const CounterSchema = new mongoose.Schema({
  _id: String,
  seq: { type: Number, default: 0 },
});

function getCounterModel() {
  return (
    mongoose.models.Counter ||
    mongoose.model<CounterDoc>("Counter", CounterSchema)
  );
}

export async function generateId(
  prefix: string,
  counterKey: string
): Promise<string> {
  const Counter = getCounterModel();
  const year = new Date().getFullYear();
  const counter = await Counter.findByIdAndUpdate(
    `${counterKey}-${year}`,
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );
  const seq = String(counter.seq).padStart(3, "0");
  return `${prefix}-${year}-${seq}`;
}
