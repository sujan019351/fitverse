import WaterLog from '../models/WaterLog.js';

export const getWaterByDate = async (req, res, next) => {
  try {
    const date = req.query.date || new Date().toISOString().split('T')[0];
    let log = await WaterLog.findOne({ user: req.user._id, date });

    if (!log) {
      log = {
        date,
        amountMl: 0,
        targetMl: req.user.waterTargetMl || 3000,
        entries: [],
      };
    }

    res.json({ waterLog: log });
  } catch (error) {
    next(error);
  }
};

export const addWaterEntry = async (req, res, next) => {
  try {
    const date = req.body.date || new Date().toISOString().split('T')[0];
    const amountMl = Number(req.body.amountMl || 250);
    const time =
      req.body.time ||
      new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

    let log = await WaterLog.findOne({ user: req.user._id, date });
    if (!log) {
      log = await WaterLog.create({
        user: req.user._id,
        date,
        amountMl,
        targetMl: req.user.waterTargetMl || 3000,
        entries: [{ amountMl, time }],
      });
    } else {
      log.amountMl += amountMl;
      log.entries.push({ amountMl, time });
      await log.save();
    }

    res.json({ waterLog: log });
  } catch (error) {
    next(error);
  }
};

export const resetWaterLog = async (req, res, next) => {
  try {
    const date = req.body.date || new Date().toISOString().split('T')[0];
    const log = await WaterLog.findOneAndUpdate(
      { user: req.user._id, date },
      { amountMl: 0, entries: [], targetMl: req.user.waterTargetMl || 3000 },
      { new: true, upsert: true }
    );
    res.json({ waterLog: log });
  } catch (error) {
    next(error);
  }
};
