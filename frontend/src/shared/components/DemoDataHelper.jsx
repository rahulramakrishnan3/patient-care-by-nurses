import { seedDummyData, clearAllData } from "../utils/seedData.js";
import "./DemoDataHelper.css";

function DemoDataHelper() {
  const handleSeed = () => {
    if (
      window.confirm("This will populate the app with test data. Continue?")
    ) {
      seedDummyData();
    }
  };

  const handleClear = () => {
    if (window.confirm("This will clear all data. Continue?")) {
      clearAllData();
      window.location.reload();
    }
  };

  return (
    <div className="demo-helper">
      <p className="demo-helper__label">For testing:</p>
      <div className="demo-helper__buttons">
        <button
          className="demo-helper__button demo-helper__button--seed"
          onClick={handleSeed}
          type="button"
        >
          📋 Seed demo data
        </button>
        <button
          className="demo-helper__button demo-helper__button--clear"
          onClick={handleClear}
          type="button"
        >
          🗑️ Clear all data
        </button>
      </div>
      <p className="demo-helper__hint">
        <strong>Doctor:</strong> <code>dr.smith@hospital.com</code> /{" "}
        <code>password123</code>
        <br />
        <strong>Nurse:</strong> <code>nurse.sarah@hospital.com</code> /{" "}
        <code>password123</code>
      </p>
    </div>
  );
}

export default DemoDataHelper;
