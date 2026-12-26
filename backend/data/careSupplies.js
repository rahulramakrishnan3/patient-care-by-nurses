export const CARE_SUPPLIES = [
  {
    id: "nitrile-gloves",
    name: "Nitrile gloves",
    category: "PPE",
    unit: "box",
    unitPrice: 450,
    description: "Disposable examination gloves",
  },
  {
    id: "surgical-masks",
    name: "Surgical masks",
    category: "PPE",
    unit: "box",
    unitPrice: 300,
    description: "Disposable procedure masks",
  },
  {
    id: "gauze-dressings",
    name: "Gauze dressings",
    category: "Wound care",
    unit: "pack",
    unitPrice: 180,
    description: "Sterile gauze dressing pads",
  },
  {
    id: "saline-wipes",
    name: "Saline wipes",
    category: "Wound care",
    unit: "pack",
    unitPrice: 250,
    description: "Single-use saline cleansing wipes",
  },
  {
    id: "alcohol-swabs",
    name: "Alcohol swabs",
    category: "General care",
    unit: "box",
    unitPrice: 120,
    description: "Single-use skin preparation swabs",
  },
  {
    id: "elastic-bandage",
    name: "Elastic bandage",
    category: "General care",
    unit: "roll",
    unitPrice: 80,
    description: "Reusable stretch support bandage",
  },
];

export const CARE_SUPPLY_IDS = CARE_SUPPLIES.map((supply) => supply.id);
