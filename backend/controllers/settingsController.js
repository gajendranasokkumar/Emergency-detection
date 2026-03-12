import Settings from "../models/Settings.js";

export const getSettings = async (req, res) => {
  try {
    let settings = await Settings.findOne();
    if (!settings) {
      settings = await Settings.create({ fireNumber: "911", accidentNumber: "911" });
    }
    res.json(settings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateSettings = async (req, res) => {
  try {
    const { fireNumber, accidentNumber } = req.body;
    let settings = await Settings.findOne();
    if (!settings) {
      settings = await Settings.create({ fireNumber, accidentNumber });
    } else {
      if (fireNumber !== undefined) settings.fireNumber = fireNumber;
      if (accidentNumber !== undefined) settings.accidentNumber = accidentNumber;
      await settings.save();
    }
    res.json(settings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
