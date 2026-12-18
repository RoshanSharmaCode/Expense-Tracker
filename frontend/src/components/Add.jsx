import React from "react";
import { modalStyles } from "../assets/dummyStyles";
import { X } from "lucide-react";

const AddTransactionModal = ({
  showModal,
  setShowModal,
  newTransaction,
  setNewTransaction,
  handleAddTransaction,
  type = "both",
  title = "Add New Transaction",
  buttonText = "Add Transaction",
  categories = [],
  color = "teal",
  loading = false,
}) => {
  if (!showModal) return null;

  const colorClass = modalStyles.colorClasses[color];

  // For the combined modal, use the currently selected transaction type.
  const selectedType = type === "both" ? newTransaction.type : type;

  // Only show categories belonging to the selected type.
  const filteredCategories = categories.filter(
    (category) => category.type === selectedType,
  );

  return (
    <div className={modalStyles.overlay}>
      <div className={modalStyles.modalContainer}>
        <div className={modalStyles.modalHeader}>
          <h3 className={modalStyles.modalTitle}>{title}</h3>

          <button
            onClick={() => setShowModal(false)}
            className={modalStyles.closeButton}
          >
            <X size={24} />
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleAddTransaction();
          }}
        >
          <div className={modalStyles.form}>
            <div>
              <label className={modalStyles.label}>Description</label>

              <input
                type="text"
                value={newTransaction.description}
                onChange={(e) => {
                  setNewTransaction((prev) => ({
                    ...prev,
                    description: e.target.value,
                  }));
                }}
                className={modalStyles.input(colorClass.ring)}
                placeholder={
                  selectedType === "income"
                    ? "Salary, Funds, etc."
                    : "Groceries, Rent, etc."
                }
                required
              />
            </div>

            <div>
              <label className={modalStyles.label}>Amount</label>

              <input
                type="number"
                min="0.01"
                step="any"
                value={newTransaction.amount}
                onChange={(e) => {
                  setNewTransaction((prev) => ({
                    ...prev,
                    amount: e.target.value,
                  }));
                }}
                className={modalStyles.input(colorClass.ring)}
                placeholder="0.00"
                required
              />
            </div>

            {type === "both" && (
              <div>
                <label className={modalStyles.label}>Type</label>

                <div className={modalStyles.typeButtonContainer}>
                  <button
                    type="button"
                    className={modalStyles.typeButton(
                      newTransaction.type === "income",
                      modalStyles.colorClasses.teal.typeButtonSelected,
                    )}
                    onClick={() =>
                      setNewTransaction((prev) => ({
                        ...prev,
                        type: "income",
                        category_id: "",
                      }))
                    }
                  >
                    Income
                  </button>

                  <button
                    type="button"
                    className={modalStyles.typeButton(
                      newTransaction.type === "expense",
                      modalStyles.colorClasses.orange.typeButtonSelected,
                    )}
                    onClick={() =>
                      setNewTransaction((prev) => ({
                        ...prev,
                        type: "expense",
                        category_id: "",
                      }))
                    }
                  >
                    Expense
                  </button>
                </div>
              </div>
            )}

            <div>
              <label className={modalStyles.label}>Category</label>

              <select
                value={newTransaction.category_id ?? ""}
                onChange={(e) => {
                  setNewTransaction((prev) => ({
                    ...prev,
                    category_id: e.target.value,
                  }));
                }}
                className={modalStyles.input(colorClass.ring)}
                required
              >
                <option value="" disabled>
                  Select a category
                </option>

                {filteredCategories.map((category) => (
                  <option value={category.id} key={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>

              {filteredCategories.length === 0 && (
                <p className="text-sm text-red-500 mt-1">
                  No categories available for this type.
                </p>
              )}
            </div>

            <button
              type="submit"
              className={modalStyles.submitButton(colorClass.button)}
              disabled={loading || filteredCategories.length === 0}
            >
              {loading ? "Processing..." : buttonText}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddTransactionModal;
