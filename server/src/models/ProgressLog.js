import mongoose from 'mongoose';

const progressLogSchema = new mongoose.Schema(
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
    weight: {
      type: Number,
      required: true,
      min: 20,
      max: 350,
    },
    bmi: {
      type: Number,
      required: true,
    },
    bodyFatPercent: {
      type: Number,
      min: 3,
      max: 65,
    },
    measurements: {
      chest: { type: Number },
      waist: { type: Number },
      hips: { type: Number },
      arms: { type: Number },
      thighs: { type: Number },
    },
    heartRate: {
      type: Number,
      min: 35,
      max: 220,
    },
    steps: {
      type: Number,
      min: 0,
    },
    photoUrl: {
      type: String,
      default: '',
    },
    notes: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

progressLogSchema.index({ user: 1, date: 1 });

const ProgressLog = mongoose.model('ProgressLog', progressLogSchema);
export default ProgressLog;
