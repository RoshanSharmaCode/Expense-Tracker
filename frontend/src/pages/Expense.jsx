import React, { useState, useMemo, useCallback } from "react";
import { useOutletContext } from "react-router-dom";
import {
  Plus,
  DollarSign,
  Download,
  Eye,
  Calendar,
  TrendingDown,
  BarChart2,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import { exportToExcel } from "../utils/exportUtils";
import FinancialCard from "../components/FinancialCard";
import TimeFrameSelector from "../components/TimeFrame";
import TransactionItem from "../components/TransactionItem";
import AddTransactionModal from "../components/Add";
import { getTimeFrameRange, generateChartPoints } from "../components/Helper";
import { CATEGORY_ICONS } from "../assets/color";
import { expensePageStyles as styles } from "../assets/dummyStyles";

const ExpensePage = () => {
  const {
    allTransactions = [],
    categories = [],
    addTransaction,
    editTransaction,
    deleteTransaction,
    timeFrame = "monthly",
    setTimeFrame = () => {},
  } = useOutletContext();

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [showAll, setShowAll] = useState(false);
  const [filter, setFilter] = useState("all");
  const [selectedMonth, setSelectedMonth] = useState(null);
  const [loading, setLoading] = useState(false);

  const [editForm, setEditForm] = useState({
    description: "",
    amount: "",
    category: "",
    date: "",
    type: "expense",
  });

  const [newTransaction, setNewTransaction] = useState({
    description: "",
    amount: "",
    type: "expense",
    category_id: "",
  });

  // Time frame range and chart points
  const timeFrameRange = useMemo(
    () => getTimeFrameRange(timeFrame, selectedMonth),
    [timeFrame, selectedMonth],
  );

  const chartPoints = useMemo(
    () => generateChartPoints(timeFrame, timeFrameRange),
    [timeFrame, timeFrameRange],
  );

  // Filter expense transactions from all transactions
  const expenseTransactions = useMemo(
    () =>
      allTransactions
        .filter((transaction) => transaction.type === "expense")
        .sort((a, b) => new Date(b.date) - new Date(a.date)),
    [allTransactions],
  );

  // Check whether a transaction falls within a date range
  const isDateInRange = useCallback((date, start, end) => {
    const transactionDate = new Date(date);
    const startDate = new Date(start);
    const endDate = new Date(end);

    transactionDate.setHours(0, 0, 0, 0);
    startDate.setHours(0, 0, 0, 0);
    endDate.setHours(23, 59, 59, 999);

    return transactionDate >= startDate && transactionDate <= endDate;
  }, []);

  // Filter transactions by selected time frame
  const timeFrameTransactions = useMemo(
    () =>
      expenseTransactions.filter((transaction) =>
        isDateInRange(
          transaction.date,
          timeFrameRange.start,
          timeFrameRange.end,
        ),
      ),
    [expenseTransactions, timeFrameRange, isDateInRange],
  );

  // Apply category, month, or year filters
  const filteredTransactions = useMemo(() => {
    if (filter === "all") return timeFrameTransactions;

    const now = new Date();

    const selectedDate = selectedMonth
      ? new Date(selectedMonth)
      : timeFrameRange?.start
        ? new Date(timeFrameRange.start)
        : now;

    return timeFrameTransactions.filter((transaction) => {
      const transactionDate = new Date(transaction.date);

      if (filter === "month") {
        return (
          transactionDate.getFullYear() === selectedDate.getFullYear() &&
          transactionDate.getMonth() === selectedDate.getMonth()
        );
      }

      if (filter === "year") {
        return transactionDate.getFullYear() === selectedDate.getFullYear();
      }

      return transaction.category?.toLowerCase() === filter.toLowerCase();
    });
  }, [timeFrameTransactions, filter, selectedMonth, timeFrameRange]);

  // Calculate totals
  const totalExpense = useMemo(
    () =>
      filteredTransactions.reduce(
        (sum, transaction) => sum + Number(transaction.amount || 0),
        0,
      ),
    [filteredTransactions],
  );

  const averageExpense = useMemo(
    () =>
      filteredTransactions.length
        ? Math.round(totalExpense / filteredTransactions.length)
        : 0,
    [filteredTransactions, totalExpense],
  );

  // Prepare chart data
  const chartData = useMemo(() => {
    const data = chartPoints.map((point) => ({
      ...point,
      expense: 0,
    }));

    filteredTransactions.forEach((transaction) => {
      const transactionDate = new Date(transaction.date);

      const point = data.find((item) =>
        timeFrame === "daily"
          ? item.hour === transactionDate.getHours()
          : timeFrame === "yearly"
            ? item.date.getMonth() === transactionDate.getMonth()
            : item.date.getDate() === transactionDate.getDate() &&
              item.date.getMonth() === transactionDate.getMonth(),
      );

      if (point) {
        point.expense += Number(transaction.amount || 0);
      }
    });

    return data;
  }, [filteredTransactions, chartPoints, timeFrame]);

  // Add expense
  const handleAddTransaction = useCallback(async () => {
    if (
      !newTransaction.description.trim() ||
      !newTransaction.amount ||
      !newTransaction.category_id
    ) {
      return;
    }

    try {
      setLoading(true);

      await addTransaction({
        title: newTransaction.description.trim(),
        amount: Number(newTransaction.amount),
        category_id: Number(newTransaction.category_id),
      });

      setNewTransaction({
        description: "",
        amount: "",
        type: "expense",
        category_id: "",
      });

      setShowModal(false);
    } catch (err) {
      console.error("Add expense error:", err);

      alert(
        err.response?.data?.message || err.message || "Failed to add expense.",
      );
    } finally {
      setLoading(false);
    }
  }, [newTransaction, addTransaction]);

  // Edit expense
  const handleEditTransaction = useCallback(async () => {
    if (!editingId || !editForm.description.trim() || !editForm.amount) {
      return;
    }

    try {
      setLoading(true);

      const existingTransaction = expenseTransactions.find(
        (transaction) => transaction.id === editingId,
      );

      if (!existingTransaction) {
        throw new Error("Transaction not found.");
      }

      await editTransaction(editingId, {
        title: editForm.description.trim(),
        amount: Number(editForm.amount),
        category_id: existingTransaction.category_id,
      });

      setEditingId(null);
    } catch (err) {
      console.error("Update expense error:", err);

      alert(
        err.response?.data?.message ||
          err.message ||
          "Failed to update expense.",
      );
    } finally {
      setLoading(false);
    }
  }, [editingId, editForm, expenseTransactions, editTransaction]);

  // Delete expense
  const handleDeleteTransaction = useCallback(
    async (id) => {
      if (!id) return;

      if (!window.confirm("Are you sure you want to delete this expense?")) {
        return;
      }

      try {
        setLoading(true);
        await deleteTransaction(id);
      } catch (err) {
        console.error("Delete expense error:", err);

        alert(
          err.response?.data?.message ||
            err.message ||
            "Failed to delete expense.",
        );
      } finally {
        setLoading(false);
      }
    },
    [deleteTransaction],
  );

  // Export filtered expenses
  const handleExport = useCallback(() => {
    try {
      const exportData = filteredTransactions.map((transaction) => ({
        Date: new Date(transaction.date).toLocaleDateString(),
        Description: transaction.description,
        Category: transaction.category,
        Amount: transaction.amount,
        Type: "Expense",
      }));

      exportToExcel(
        exportData,
        `expenses_${new Date().toISOString().slice(0, 10)}`,
      );
    } catch (err) {
      console.error("Export error:", err);
      alert("Failed to export data.");
    }
  }, [filteredTransactions]);

  return (
    <div className={styles.container}>
      <div className={styles.headerCard}>
        <div className={styles.headerContainer}>
          <div>
            <h1 className={styles.headerTitle}>Expense Overview</h1>
            <p className={styles.headerSubtitle}>
              Track and manage your expenses
            </p>
          </div>

          <button
            onClick={() => setShowModal(true)}
            className={styles.addButton}
            disabled={loading}
          >
            <Plus size={20} /> {loading ? "Processing..." : "Add Expense"}
          </button>
        </div>

        <div className={styles.timeframePositioning}>
          <TimeFrameSelector
            timeFrame={timeFrame}
            setTimeFrame={(frame) => {
              setTimeFrame(frame);
              setSelectedMonth(null);
            }}
            options={["daily", "weekly", "monthly", "yearly"]}
            color="orange"
          />
        </div>
      </div>

      <div className={styles.cardsGrid}>
        <FinancialCard
          icon={
            <div className={styles.iconOrange}>
              <DollarSign className={`w-5 h-5 ${styles.textOrange}`} />
            </div>
          }
          label="Total Expenses"
          value={`$${totalExpense.toLocaleString()}`}
          additionalContent={
            <div className="mt-2 text-xs text-gray-500 flex items-center">
              <Calendar className="w-3 h-3 mr-1" />
              {timeFrameRange.label}
            </div>
          }
          borderColor={styles.borderOrange}
        />

        <FinancialCard
          icon={
            <div className={styles.iconAmber}>
              <BarChart2 className={`w-5 h-5 ${styles.textAmber}`} />
            </div>
          }
          label="Average Expense"
          value={`$${averageExpense.toLocaleString()}`}
          additionalContent={
            <div className="mt-2 text-xs text-gray-500 flex items-center">
              <Calendar className="w-3 h-3 mr-1" />
              {filteredTransactions.length} transactions
            </div>
          }
          borderColor={styles.borderAmber}
        />

        <FinancialCard
          icon={
            <div className={styles.iconYellow}>
              <TrendingDown className={`w-5 h-5 ${styles.textYellow}`} />
            </div>
          }
          label="Transactions"
          value={filteredTransactions.length}
          additionalContent={
            <div className="mt-2 text-xs text-gray-500 flex items-center">
              <Calendar className="w-3 h-3 mr-1" />
              {filter === "all" ? "All records" : "Filtered records"}
            </div>
          }
          borderColor={styles.borderYellow}
        />
      </div>

      <div className={styles.chartContainer}>
        <div className={styles.chartHeader}>
          <h3 className={styles.chartTitle}>
            <BarChart2 className="w-6 h-6 text-orange-500" />
            {timeFrame === "daily"
              ? "Hourly"
              : timeFrame === "yearly"
                ? "Monthly"
                : "Daily"}{" "}
            Expense Trends
            <span className="text-sm text-gray-500 font-normal">
              {" "}
              ({timeFrameRange.label})
            </span>
          </h3>

          <button onClick={handleExport} className={styles.chartExportButton}>
            <Download size={18} /> Export Data
          </button>
        </div>

        <div className={styles.chartHeight}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={chartData}
              margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
            >
              <defs>
                <linearGradient
                  id="expenseGradient"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="5%" stopColor="#ff9800" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#ff9800" stopOpacity={0.1} />
                </linearGradient>
              </defs>

              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#f3f4f6"
                vertical={false}
              />

              <XAxis
                dataKey="label"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#6b7280", fontSize: 12 }}
              />

              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#6b7280", fontSize: 12 }}
                width={60}
                tickFormatter={(value) => `$${value.toLocaleString()}`}
              />

              <Tooltip
                formatter={(value) => [
                  `$${Math.round(value).toLocaleString()}`,
                  "Expense",
                ]}
                contentStyle={styles.tooltipContent}
              />

              <Area
                type="monotone"
                dataKey="expense"
                stroke="#ff9800"
                fill="url(#expenseGradient)"
                strokeWidth={2}
                activeDot={{ r: 6, fill: "#ff9800" }}
              />

              {chartData.map(
                (point, index) =>
                  point.isCurrent && (
                    <ReferenceLine
                      key={index}
                      x={point.label}
                      stroke="#ff5722"
                      strokeWidth={2}
                      strokeDasharray="3 3"
                    />
                  ),
              )}
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className={styles.transactionsContainer}>
        <div className={styles.transactionsHeader}>
          <h3 className={styles.transactionsTitle}>
            <DollarSign className="w-6 h-6 -mx-1.5 lg:-mx-2 md:-mx-0 text-orange-500" />
            Expense Transactions
            <span className="text-sm text-gray-500 font-normal">
              {" "}
              ({timeFrameRange.label})
            </span>
          </h3>

          <div className="flex flex-col sm:flex-row gap-2 md:gap-3 w-full sm:w-auto">
            <div className="relative w-full sm:w-auto">
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className={styles.filterSelect}
              >
                <option value="all">All Transactions</option>
                <option value="month">This Month</option>
                <option value="year">This Year</option>

                {categories
                  .filter((category) => category.type === "expense")
                  .map((category) => (
                    <option key={category.id} value={category.name}>
                      {category.name}
                    </option>
                  ))}
              </select>
            </div>

            <button onClick={handleExport} className={styles.exportButton}>
              <Download size={18} /> Export
            </button>
          </div>
        </div>

        <div className={styles.transactionsList}>
          {filteredTransactions
            .slice(0, showAll ? filteredTransactions.length : 8)
            .map((transaction) => (
              <TransactionItem
                key={transaction.id}
                transaction={transaction}
                isEditing={editingId === transaction.id}
                editForm={editForm}
                setEditForm={setEditForm}
                onSave={handleEditTransaction}
                onCancel={() => setEditingId(null)}
                onDelete={handleDeleteTransaction}
                type="expense"
                categoryIcons={CATEGORY_ICONS}
                setEditingId={setEditingId}
                containerClass={styles.transactionItemContainer}
                amountClass={styles.transactionAmount}
                iconClass={styles.transactionIcon}
              />
            ))}

          {!showAll && filteredTransactions.length > 8 && (
            <button
              onClick={() => setShowAll(true)}
              className={styles.viewAllButton}
            >
              <Eye size={18} /> View All {filteredTransactions.length}{" "}
              Transactions
            </button>
          )}

          {filteredTransactions.length === 0 && (
            <div className={styles.emptyState}>
              <div className={styles.emptyStateIcon}>
                <DollarSign className="w-8 h-8 text-orange-400" />
              </div>

              <p className={styles.emptyStateText}>
                No expense transactions found
              </p>

              <p className={styles.emptyStateSubtext}>
                {filter === "all"
                  ? "You haven't recorded any expenses yet"
                  : `No ${filter} transactions found`}
              </p>

              <button
                onClick={() => setShowModal(true)}
                className={styles.addButton}
              >
                <Plus size={20} /> Add Expense
              </button>
            </div>
          )}
        </div>
      </div>

      <AddTransactionModal
        showModal={showModal}
        setShowModal={setShowModal}
        newTransaction={newTransaction}
        setNewTransaction={setNewTransaction}
        handleAddTransaction={handleAddTransaction}
        loading={loading}
        type="expense"
        title="Add New Expense"
        buttonText="Add Expense"
        categories={categories.filter(
          (category) => category.type === "expense",
        )}
        color="orange"
      />
    </div>
  );
};

export default ExpensePage;
