import mongoose from 'mongoose';

const waterLogSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    date: {
      type: String, // YYYY-MM-DD
      required: true,
    },
    amountMl: {
      type: Number,
      default: 0,
      min: 0,
    },
    targetMl: {
      type: Number,
      default: 3000,
    },
    entries: [
      {
        amountMl: { type: Number, required: true },
        time: { type: String, required: true },
      },
    ],
  },
  { timestamps: true }
);

waterLogSchema.index({ user: 1, date: 1 }, { unique: true });

const WaterLog = mongoose.model('WaterLog', waterLogSchema);
export default WaterLog;
