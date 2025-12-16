import PrebookingService from "../services/prebookingService.js";

export const createPrebooking = async (req, res) => {
  try {
    const { userId, date, items } = req.body;
    const result = await PrebookingService.createPrebooking({
      userId,
      date,
      items,
    });
    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: result.message,
        conflicts: result.conflicts || [],
        suggestion: result.suggestion || null,
      });
    }
    return res.status(201).json({ success: true, data: result.data });
  } catch (error) {
    console.error("createPrebooking error", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getPrebookings = async (req, res) => {
  try {
    const filters = req.query || {};
    const result = await PrebookingService.getPrebookings(filters);
    if (!result.success)
      return res.status(400).json({ success: false, message: result.message });
    return res.status(200).json({ success: true, data: result.data });
  } catch (error) {
    console.error("getPrebookings error", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const updatePrebookingItem = async (req, res) => {
  try {
    const { prebookingId, itemIndex } = req.params;
    const updates = req.body;
    const result = await PrebookingService.updatePrebookingItem({
      prebookingId,
      itemIndex: parseInt(itemIndex, 10),
      updates,
    });
    if (!result.success)
      return res.status(400).json({ success: false, message: result.message });
    return res.status(200).json({ success: true, data: result.data });
  } catch (error) {
    console.error("updatePrebookingItem error", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};
