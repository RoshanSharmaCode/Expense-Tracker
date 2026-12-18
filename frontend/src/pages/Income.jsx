import { useState, useMemo, useCallback } from "react";
import { useOutletContext } from "react-router-dom";
import {
  Plus,
  DollarSign,
  Download,
  Eye,
  Calendar,
  TrendingUp,
  Filter,
  BarChart2,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  Cell,
  ReferenceLine,
} from "recharts";
import { exportToExcel } from "../utils/exportUtils";
import AddTransactionModal from "../components/Add";
import TransactionItem from "../components/TransactionItem";
import TimeFrameSelector from "../components/TimeFrame";
import FinancialCard from "../components/FinancialCard";
import { getTimeFrameRange, generateChartPoints } from "../components/Helper";
import { INCOME_COLORS, CATEGORY_ICONS_Inc } from "../assets/color";
import { incomeStyles as styles } from "../assets/dummyStyles";

const IncomeChart = ({ chartData, timeFrame, timeFrameRange }) => (
  <div className={styles.chartContainer}>
    <div className={styles.chartHeaderContainer}>
      <h3 className={styles.chartTitle}>
        <BarChart2 className="w-5 h-5 md:w-6 md:h-6 text-green-500" />
        {timeFrame === "daily"
          ? "Hourly"
          : timeFrame === "yearly"
            ? "Monthly"
            : "Daily"}{" "}
        Income Trends
        <span className="text-sm text-gray-500 font-normal">
          {" "}
          ({timeFrameRange.label})
        </span>
      </h3>
    </div>

    <div className={styles.chartHeight}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={chartData}
          margin={{ top: 20, right: 20, left: 10, bottom: 20 }}
        >
          <defs>
            <linearGradient id="incomeBarGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10b981" />
              <stop offset="100%" stopColor="#059669" />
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
            width={50}
            tickFormatter={(value) => `$${value.toLocaleString()}`}
          />

          <Tooltip
            formatter={(value) => [
              `$${Math.round(value).toLocaleString()}`,
              "Income",
            ]}
            contentStyle={styles.tooltipContent}
          />

          <Bar
            dataKey="income"
            name="Income"
            radius={[6, 6, 0, 0]}
            barSize={20}
          >
            {chartData.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={INCOME_COLORS[index % INCOME_COLORS.length]}
              />
            ))}
          </Bar>

          {chartData.map(
            (point, index) =>
              point.isCurrent && (
                <ReferenceLine
                  key={index}
                  x={point.label}
                  stroke="#10b981"
                  strokeWidth={2}
                  strokeDasharray="3 3"
                />
              ),
          )}
        </BarChart>
      </ResponsiveContainer>
    </div>
  </div>
);

const FilterSection = ({ filter, setFilter, handleExport, categories }) => (
  <div className={styles.filterContainer}>
    <div className="relative w-full sm:w-auto">
      <select
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
        className={styles.filterSelect}
      >
        <option value="all">All Transactions</option>
        <option value="month">This Month</option>
        <option value="year">This Year</option>

        {categories.map((category) => (
          <option key={category.id} value={category.name}>
            {category.name}
          </option>
        ))}
      </select>

      <Filter className={styles.filterIcon} />
    </div>

    <button onClick={handleExport} className={styles.exportButton}>
      <Download size={16} className="md:size-4" /> Export
    </button>
  </div>
);

const Income = () => {
  const {
    transactions: outletTransactions = [],
    categories = [],
    timeFrame = "monthly",
    setTimeFrame = () => {},
    addTransaction,
    editTransaction,
    deleteTransaction,
  } = useOutletContext();

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [showAll, setShowAll] = useState(false);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(false);

  const [newTransaction, setNewTransaction] = useState({
    description: "",
    amount: "",
    type: "income",
    category_id: "",
  });

  const [editForm, setEditForm] = useState({
    description: "",
    amount: "",
    category: "",
  });

  // Only income categories should appear on this page.
  const incomeCategories = useMemo(
    () => categories.filter((category) => category.type === "income"),
    [categories],
  );

  const timeFrameRange = useMemo(
    () => getTimeFrameRange(timeFrame, null),
    [timeFrame],
  );

  const chartPoints = useMemo(
    () => generateChartPoints(timeFrame, timeFrameRange),
    [timeFrame, timeFrameRange],
  );

  const isDateInRange = useCallback((date, start, end) => {
    const transactionDate = new Date(date);
    const startDate = new Date(start);
    const endDate = new Date(end);

    transactionDate.setHours(0, 0, 0, 0);
    startDate.setHours(0, 0, 0, 0);
    endDate.setHours(23, 59, 59, 999);

    return transactionDate >= startDate && transactionDate <= endDate;
  }, []);

  const incomeTransactions = useMemo(
    () =>
      outletTransactions
        .filter((transaction) => transaction.type === "income")
        .sort((a, b) => new Date(b.date) - new Date(a.date)),
    [outletTransactions],
  );

  const timeFrameTransactions = useMemo(
    () =>
      incomeTransactions.filter((transaction) =>
        isDateInRange(
          transaction.date,
          timeFrameRange.start,
          timeFrameRange.end,
        ),
      ),
    [incomeTransactions, timeFrameRange, isDateInRange],
  );

  const filteredTransactions = useMemo(() => {
    if (filter === "all") return timeFrameTransactions;

    return timeFrameTransactions.filter((transaction) => {
      if (filter === "month" || filter === "year") {
        const transactionDate = new Date(transaction.date);

        if (filter === "month") {
          return (
            transactionDate.getMonth() === timeFrameRange.start.getMonth() &&
            transactionDate.getFullYear() === timeFrameRange.start.getFullYear()
          );
        }

        return (
          transactionDate.getFullYear() === timeFrameRange.start.getFullYear()
        );
      }

      return transaction.category?.toLowerCase() === filter.toLowerCase();
    });
  }, [timeFrameTransactions, filter, timeFrameRange]);

  const chartData = useMemo(() => {
    const data = chartPoints.map((point) => ({
      ...point,
      income: 0,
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
        point.income += Math.round(Number(transaction.amount));
      }
    });

    return data;
  }, [filteredTransactions, chartPoints, timeFrame]);

  // Calculate these values from the transactions already fetched by Layout.
  const totalIncome = useMemo(
    () =>
      filteredTransactions.reduce(
        (sum, transaction) => sum + Number(transaction.amount || 0),
        0,
      ),
    [filteredTransactions],
  );

  const transactionsCount = filteredTransactions.length;

  const averageIncome = transactionsCount ? totalIncome / transactionsCount : 0;

  // Add a transaction through Layout's shared API function.
  const handleAddTransaction = useCallback(async () => {
    if (
      !newTransaction.description.trim() ||
      !newTransaction.amount ||
      !newTransaction.category_id
    ) {
      alert("Please fill in all fields.");
      return;
    }

    const amount = Number(newTransaction.amount);
    const categoryId = Number(newTransaction.category_id);

    if (!Number.isFinite(amount) || amount <= 0) {
      alert("Please enter a valid amount.");
      return;
    }

    try {
      setLoading(true);

      await addTransaction({
        title: newTransaction.description.trim(),
        category_id: categoryId,
        amount,
      });

      setNewTransaction({
        description: "",
        amount: "",
        type: "income",
        category_id: "",
      });

      setShowModal(false);
    } catch (err) {
      console.error("Add income error:", err);

      alert(
        err?.response?.data?.message || err?.message || "Failed to add income.",
      );
    } finally {
      setLoading(false);
    }
  }, [newTransaction, addTransaction]);

  // Resolve the selected category name to its database ID.
  const handleEditTransaction = useCallback(async () => {
    if (!editingId || !editForm.description.trim() || !editForm.amount) {
      return;
    }

    const selectedCategory = incomeCategories.find(
      (category) =>
        String(category.id) === String(editForm.category) ||
        category.name.toLowerCase() === String(editForm.category).toLowerCase(),
    );

    const categoryId = selectedCategory?.id || Number(editForm.category);

    if (!categoryId || !Number.isFinite(Number(categoryId))) {
      alert("Please select a valid income category.");
      return;
    }

    const amount = Number(editForm.amount);

    if (!Number.isFinite(amount) || amount <= 0) {
      alert("Please enter a valid amount.");
      return;
    }

    try {
      setLoading(true);

      await editTransaction(editingId, {
        title: editForm.description.trim(),
        category_id: Number(categoryId),
        amount,
      });

      setEditingId(null);
    } catch (err) {
      console.error("Update income error:", err);

      alert(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to update income.",
      );
    } finally {
      setLoading(false);
    }
  }, [editingId, editForm, incomeCategories, editTransaction]);

  const handleDeleteTransaction = useCallback(
    async (id) => {
      if (!id) return;

      if (!window.confirm("Are you sure you want to delete this income?")) {
        return;
      }

      try {
        setLoading(true);
        await deleteTransaction(id);
      } catch (err) {
        console.error("Delete income error:", err);

        alert(
          err?.response?.data?.message ||
            err?.message ||
            "Failed to delete income.",
        );
      } finally {
        setLoading(false);
      }
    },
    [deleteTransaction],
  );

  const handleExport = useCallback(() => {
    try {
      const exportData = filteredTransactions.map((transaction) => ({
        Date: new Date(transaction.date).toLocaleDateString(),
        Description: transaction.description,
        Category: transaction.category,
        Amount: transaction.amount,
        Type: "Income",
      }));

      if (exportData.length === 0) {
        alert("There are no income transactions to export.");
        return;
      }

      exportToExcel(
        exportData,
        `income_${new Date().toISOString().slice(0, 10)}`,
      );
    } catch (err) {
      console.error("Export error:", err);
      alert("Failed to export data.");
    }
  }, [filteredTransactions]);

  return (
    <div className={styles.wrapper}>
      <div className={styles.headerContainer}>
        <div className={styles.header}>
          <div>
            <h1 className={styles.headerTitle}>Income Overview</h1>
            <p className={styles.headerSubtitle}>
              Track and manage your income sources
            </p>
          </div>

          <button
            onClick={() => setShowModal(true)}
            className={styles.addButton}
            disabled={loading}
          >
            <Plus size={18} className="md:size-5" />{" "}
            {loading ? "Processing..." : "Add Income"}
          </button>
        </div>

        <div className={styles.timeFrameContainer}>
          <TimeFrameSelector
            timeFrame={timeFrame}
            setTimeFrame={setTimeFrame}
            options={["daily", "weekly", "monthly", "yearly"]}
            color="teal"
          />
        </div>
      </div>

      <div className={styles.summaryGrid}>
        <FinancialCard
          icon={
            <div className={styles.iconGreen}>
              <DollarSign
                className={`w-4 h-4 md:w-5 md:h-5 ${styles.textGreen}`}
              />
            </div>
          }
          label="Total Income"
          value={`$${totalIncome.toLocaleString()}`}
          additionalContent={
            <div className="mt-2 text-xs text-gray-500 flex items-center">
              <Calendar className="w-3 h-3 mr-1" /> {timeFrameRange.label}
            </div>
          }
        />

        <FinancialCard
          icon={
            <div className={styles.iconBlue}>
              <BarChart2
                className={`w-4 h-4 md:w-5 md:h-5 ${styles.textBlue}`}
              />
            </div>
          }
          label="Average Income"
          value={`$${averageIncome.toLocaleString(undefined, {
            maximumFractionDigits: 2,
          })}`}
          additionalContent={
            <div className="mt-2 text-xs text-gray-500 flex items-center">
              <Calendar className="w-3 h-3 mr-1" /> {transactionsCount}{" "}
              transactions
            </div>
          }
        />

        <FinancialCard
          icon={
            <div className={styles.iconPurple}>
              <TrendingUp
                className={`w-4 h-4 md:w-5 md:h-5 ${styles.textPurple}`}
              />
            </div>
          }
          label="Transactions"
          value={transactionsCount}
          additionalContent={
            <div className="mt-2 text-xs text-gray-500 flex items-center">
              <Calendar className="w-3 h-3 mr-1" />
              {filter === "all" ? "All records" : "Filtered records"}
            </div>
          }
        />
      </div>

      <IncomeChart
        chartData={chartData}
        timeFrame={timeFrame}
        timeFrameRange={timeFrameRange}
      />

      <div className={styles.listContainer}>
        <div className={styles.header}>
          <h3 className={styles.sectionTitle}>
            <DollarSign className="w-5 h-5 md:w-6 md:h-6 text-green-500" />
            Income Transactions
            <span className="text-sm text-gray-500 font-normal">
              {" "}
              ({timeFrameRange.label})
            </span>
          </h3>

          <FilterSection
            filter={filter}
            setFilter={setFilter}
            handleExport={handleExport}
            categories={incomeCategories}
          />
        </div>

        <div className={styles.transactionList}>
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
                type="income"
                categoryIcons={CATEGORY_ICONS_Inc}
                setEditingId={setEditingId}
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
            <div className={styles.emptyStateContainer}>
              <div className={styles.emptyStateIcon}>
                <DollarSign className="w-6 h-6 md:w-8 md:h-8 text-green-400" />
              </div>

              <p className={styles.emptyStateText}>
                No income transactions found
              </p>

              <p className={styles.emptyStateSubtext}>
                {filter === "all"
                  ? "You haven't recorded any income yet"
                  : `No ${filter} transactions found`}
              </p>

              <button
                onClick={() => setShowModal(true)}
                className={styles.emptyStateButton}
              >
                <Plus size={16} className="md:size-5" /> Add Income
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
        type="income"
        title="Add New Income"
        buttonText="Add Income"
        categories={incomeCategories}
        color="teal"
      />
    </div>
  );
};

export default Income;
