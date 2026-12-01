
const StoreSettings = require("../models/StoreSettings");

// GET STORE SETTINGS
const getStoreSettings = async (req, res) => {
  try {
    let settings = await StoreSettings.findOne();

    // Create default settings if none exist
    if (!settings) {
      settings = await StoreSettings.create({});
    }

    return res.status(200).json({
      success: true,
      settings,
    });
  } catch (error) {
    console.error("Get store settings error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch store settings.",
    });
  }
};

// UPDATE STORE SETTINGS
const updateStoreSettings = async (req, res) => {
  try {
    const allowedFields = [
      "storeName",
      "logo",
      "description",
      "contactEmail",
      "contactPhone",
      "address",
      "currency",
      "taxPercentage",
      "shippingCharge",
      "freeShippingThreshold",
      "announcement",
      "isAnnouncementActive",
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid settings were provided.",
      });
    }

    const settings = await StoreSettings.findOneAndUpdate(
      {},
      { $set: updates },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );

    return res.status(200).json({
      success: true,
      message: "Store settings updated successfully!",
      settings,
    });
  } catch (error) {
    console.error("Update store settings error:", error);

    return res.status(400).json({
      success: false,
      message: error.message || "Unable to update store settings.",
    });
  }
};

module.exports = {
  getStoreSettings,
  updateStoreSettings,
};
