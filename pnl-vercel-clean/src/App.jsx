import React, { useEffect, useMemo, useState } from 'react'
import {
  Trash2,
  Plus,
  Wallet,
  TrendingUp,
  TrendingDown,
  Landmark,
  ArrowDownUp,
  Save,
  PieChart as PieChartIcon,
  BarChart3,
  LayoutGrid,
} from 'lucide-react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  CartesianGrid,
  Tooltip,
  XAxis,
  YAxis,
  Legend,
  PieChart,
  Pie,
  Cell,
} from 'recharts'

const COLORS = ['#cbd5e1', '#94a3b8', '#64748b', '#475569', '#334155', '#0f172a']

const createDefaultData = () => ({
  monthLabel: new Date().toLocaleDateString('ru-RU', { month: 'long', year: 'numeric' }),
  selectedHistoryMonth: 'all',
  activeTab: 'finance',
  incomes: [
    { id: crypto.randomUUID(), name: 'Зарплата / работа', amount: '' },
    { id: crypto.randomUUID(), name: 'Фриланс', amount: '' },
    { id: crypto.randomUUID(), name: 'Разовые проекты', amount: '' },
    { id: crypto.randomUUID(), name: 'Побочки / шабашки', amount: '' },
  ],
  expenses: [
    { id: crypto.randomUUID(), name: 'База', items: [
      { id: crypto.randomUUID(), name: 'Жильё', amount: '' },
      { id: crypto.randomUUID(), name: 'Еда дома / магазин', amount: '' },
      { id: crypto.randomUUID(), name: 'Транспорт', amount: '' },
      { id: crypto.randomUUID(), name: 'Связь / интернет', amount: '' },
    ] },
    { id: crypto.randomUUID(), name: 'Комфорт', items: [
      { id: crypto.randomUUID(), name: 'Кафе / доставка', amount: '' },
      { id: crypto.randomUUID(), name: 'Одежда', amount: '' },
      { id: crypto.randomUUID(), name: 'Подписки', amount: '' },
    ] },
    { id: crypto.randomUUID(), name: 'Развитие', items: [
      { id: crypto.randomUUID(), name: 'Обучение / курсы', amount: '' },
      { id: crypto.randomUUID(), name: 'Книги', amount: '' },
      { id: crypto.randomUUID(), name: 'Спорт', amount: '' },
    ] },
    { id: crypto.randomUUID(), name: 'Удовольствие', items: [
      { id: crypto.randomUUID(), name: 'Развлечения', amount: '' },
      { id: crypto.randomUUID(), name: 'Импульсные покупки', amount: '' },
      { id: crypto.randomUUID(), name: 'Подарки', amount: '' },
    ] },
    { id: crypto.randomUUID(), name: 'Инвестиции в будущее', items: [
      { id: crypto.randomUUID(), name: 'Подушка безопасности', amount: '' },
      { id: crypto.randomUUID(), name: 'Инвестиции / накопления', amount: '' },
      { id: crypto.randomUUID(), name: 'Большие цели', amount: '' },
    ] },
  ],
  cashFlow: {
    openingBalance: '',
    categories: [
      {
        id: crypto.randomUUID(),
        name: 'Доходы',
        type: 'inflow',
        items: [
          { id: crypto.randomUUID(), name: 'Основной доход', amount: '', pnlLinked: true },
          { id: crypto.randomUUID(), name: 'Прочие поступления', amount: '', pnlLinked: true },
        ],
      },
      {
        id: crypto.randomUUID(),
        name: 'Расходы',
        type: 'outflow',
        items: [
          { id: crypto.randomUUID(), name: 'Обязательные платежи', amount: '', pnlLinked: true },
          { id: crypto.randomUUID(), name: 'Прочие списания', amount: '', pnlLinked: true },
        ],
      },
    ],
  },
  taskBoard: {
    urgentImportant: [],
    notUrgentImportant: [],
    urgentNotImportant: [],
    notUrgentNotImportant: [],
  },
  history: [],
})

const money = (value) => new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
  maximumFractionDigits: 0,
}).format(value || 0)

const num = (v) => {
  const cleaned = String(v ?? '').replace(/\s/g, '').replace(',', '.')
  const parsed = Number(cleaned)
  return Number.isFinite(parsed) ? parsed : 0
}

export default function App() {
  const [data, setData] = useState(() => {
    const saved = localStorage.getItem('personal-pnl-data')
    if (!saved) return createDefaultData()
    try {
      const parsed = JSON.parse(saved)
      return {
        ...createDefaultData(),
        ...parsed,
        cashFlow: parsed.cashFlow || parsed.cashflow || createDefaultData().cashFlow,
        taskBoard: parsed.taskBoard || createDefaultData().taskBoard,
        history: parsed.history || [],
      }
    } catch {
      return createDefaultData()
    }
  })

  useEffect(() => {
    localStorage.setItem('personal-pnl-data', JSON.stringify(data))
  }, [data])

  const expenseCategoryTotals = useMemo(
    () => data.expenses.map((category) => ({
      ...category,
      total: category.items.reduce((sum, item) => sum + num(item.amount), 0),
    })),
    [data.expenses]
  )

  const totalIncome = useMemo(() => {
    const manual = data.incomes.reduce((sum, item) => sum + num(item.amount), 0)
    const linked = (data.cashFlow.categories || [])
      .filter((c) => c.type === 'inflow')
      .reduce((sum, category) => sum + category.items.filter((i) => i.pnlLinked).reduce((s, item) => s + num(item.amount), 0), 0)
    return manual + linked
  }, [data.incomes, data.cashFlow])

  const totalExpenses = useMemo(() => {
    const manual = expenseCategoryTotals.reduce((sum, category) => sum + category.total, 0)
    const linked = (data.cashFlow.categories || [])
      .filter((c) => c.type === 'outflow')
      .reduce((sum, category) => sum + category.items.filter((i) => i.pnlLinked).reduce((s, item) => s + num(item.amount), 0), 0)
    return manual + linked
  }, [expenseCategoryTotals, data.cashFlow])

  const net = totalIncome - totalExpenses

  const cashIn = useMemo(() =>
    (data.cashFlow.categories || [])
      .filter((c) => c.type === 'inflow')
      .reduce((sum, category) => sum + category.items.reduce((s, item) => s + num(item.amount), 0), 0),
    [data.cashFlow]
  )

  const cashOut = useMemo(() =>
    (data.cashFlow.categories || [])
      .filter((c) => c.type === 'outflow')
      .reduce((sum, category) => sum + category.items.reduce((s, item) => s + num(item.amount), 0), 0),
    [data.cashFlow]
  )

  const openingBalance = num(data.cashFlow.openingBalance || 0)
  const closingBalance = openingBalance + cashIn - cashOut

  const historyOptions = useMemo(() => ['all', ...(data.history || []).map((item) => item.monthLabel)], [data.history])
  const filteredHistory = useMemo(() => {
    if (data.selectedHistoryMonth === 'all') return data.history
    return data.history.filter((item) => item.monthLabel === data.selectedHistoryMonth)
  }, [data.history, data.selectedHistoryMonth])

  const expensePercentData = useMemo(() => {
    const total = totalExpenses || 1
    return expenseCategoryTotals
      .filter((category) => category.total > 0)
      .map((category) => ({
        name: category.name,
        value: Number(((category.total / total) * 100).toFixed(1)),
        amount: category.total,
      }))
  }, [expenseCategoryTotals, totalExpenses])

  const updateRoot = (patch) => setData((prev) => ({ ...prev, ...patch }))

  const updateIncome = (id, field, value) => setData((prev) => ({
    ...prev,
    incomes: prev.incomes.map((item) => item.id === id ? { ...item, [field]: value } : item),
  }))

  const addIncome = () => setData((prev) => ({
    ...prev,
    incomes: [...prev.incomes, { id: crypto.randomUUID(), name: 'Новый доход', amount: '' }],
  }))

  const removeIncome = (id) => setData((prev) => ({
    ...prev,
    incomes: prev.incomes.filter((item) => item.id !== id),
  }))

  const updateCategoryName = (categoryId, value) => setData((prev) => ({
    ...prev,
    expenses: prev.expenses.map((category) => category.id === categoryId ? { ...category, name: value } : category),
  }))

  const addCategory = () => setData((prev) => ({
    ...prev,
    expenses: [...prev.expenses, { id: crypto.randomUUID(), name: 'Новая категория', items: [{ id: crypto.randomUUID(), name: 'Новая статья', amount: '' }] }],
  }))

  const removeCategory = (categoryId) => setData((prev) => ({
    ...prev,
    expenses: prev.expenses.filter((category) => category.id !== categoryId),
  }))

  const updateExpenseItem = (categoryId, itemId, field, value) => setData((prev) => ({
    ...prev,
    expenses: prev.expenses.map((category) => category.id === categoryId
      ? { ...category, items: category.items.map((item) => item.id === itemId ? { ...item, [field]: value } : item) }
      : category),
  }))

  const addExpenseItem = (categoryId) => setData((prev) => ({
    ...prev,
    expenses: prev.expenses.map((category) => category.id === categoryId
      ? { ...category, items: [...category.items, { id: crypto.randomUUID(), name: 'Новая статья', amount: '' }] }
      : category),
  }))

  const removeExpenseItem = (categoryId, itemId) => setData((prev) => ({
    ...prev,
    expenses: prev.expenses.map((category) => category.id === categoryId
      ? { ...category, items: category.items.filter((item) => item.id !== itemId) }
      : category),
  }))

  const updateCashFlowField = (field, value) => setData((prev) => ({
    ...prev,
    cashFlow: { ...prev.cashFlow, [field]: value },
  }))

  const updateCashFlowCategory = (categoryId, field, value) => setData((prev) => ({
    ...prev,
    cashFlow: {
      ...prev.cashFlow,
      categories: prev.cashFlow.categories.map((category) => category.id === categoryId ? { ...category, [field]: value } : category),
    },
  }))

  const addCashFlowCategory = (type) => setData((prev) => ({
    ...prev,
    cashFlow: {
      ...prev.cashFlow,
      categories: [...prev.cashFlow.categories, {
        id: crypto.randomUUID(),
        name: type === 'inflow' ? 'Новая категория поступлений' : 'Новая категория списаний',
        type,
        items: [{ id: crypto.randomUUID(), name: 'Новая статья', amount: '', pnlLinked: true }],
      }],
    },
  }))

  const removeCashFlowCategory = (categoryId) => setData((prev) => ({
    ...prev,
    cashFlow: {
      ...prev.cashFlow,
      categories: prev.cashFlow.categories.filter((category) => category.id !== categoryId),
    },
  }))

  const updateCashFlowItem = (categoryId, itemId, field, value) => setData((prev) => ({
    ...prev,
    cashFlow: {
      ...prev.cashFlow,
      categories: prev.cashFlow.categories.map((category) => category.id === categoryId
        ? { ...category, items: category.items.map((item) => item.id === itemId ? { ...item, [field]: value } : item) }
        : category),
    },
  }))

  const addCashFlowItem = (categoryId) => setData((prev) => ({
    ...prev,
    cashFlow: {
      ...prev.cashFlow,
      categories: prev.cashFlow.categories.map((category) => category.id === categoryId
        ? { ...category, items: [...category.items, { id: crypto.randomUUID(), name: 'Новая статья', amount: '', pnlLinked: true }] }
        : category),
    },
  }))

  const removeCashFlowItem = (categoryId, itemId) => setData((prev) => ({
    ...prev,
    cashFlow: {
      ...prev.cashFlow,
      categories: prev.cashFlow.categories.map((category) => category.id === categoryId
        ? { ...category, items: category.items.filter((item) => item.id !== itemId) }
        : category),
    },
  }))

  const saveMonthToHistory = () => setData((prev) => {
    const record = {
      id: crypto.randomUUID(),
      monthLabel: prev.monthLabel || new Date().toLocaleDateString('ru-RU', { month: 'long', year: 'numeric' }),
      income: totalIncome,
      expenses: totalExpenses,
      net,
      cashIn,
      cashOut,
      closingBalance,
    }
    return {
      ...prev,
      history: [...prev.history.filter((item) => item.monthLabel !== record.monthLabel), record],
      selectedHistoryMonth: record.monthLabel,
    }
  })

  const addTask = (quadrant) => setData((prev) => ({
    ...prev,
    taskBoard: { ...prev.taskBoard, [quadrant]: [...prev.taskBoard[quadrant], { id: crypto.randomUUID(), text: 'Новая задача' }] },
  }))

  const updateTask = (quadrant, id, value) => setData((prev) => ({
    ...prev,
    taskBoard: { ...prev.taskBoard, [quadrant]: prev.taskBoard[quadrant].map((task) => task.id === id ? { ...task, text: value } : task) },
  }))

  const removeTask = (quadrant, id) => setData((prev) => ({
    ...prev,
    taskBoard: { ...prev.taskBoard, [quadrant]: prev.taskBoard[quadrant].filter((task) => task.id !== id) },
  }))

  const resetAll = () => setData(createDefaultData())

  return (
    <div className="app-shell">
      <div className="container">
        <div className="toolbar card">
          <div className="card-content toolbar-top">
            <div className="title">
              <h1>PnL для себя</h1>
              <p>Личная система: PnL, Cash Flow, аналитика по месяцам и задачник.</p>
            </div>
            <div className="actions">
              <button className={data.activeTab === 'finance' ? 'button' : 'button-outline'} onClick={() => updateRoot({ activeTab: 'finance' })}>Финансы</button>
              <button className={data.activeTab === 'tasks' ? 'button' : 'button-outline'} onClick={() => updateRoot({ activeTab: 'tasks' })}>Задачник</button>
              <input className="input" style={{ maxWidth: 220 }} value={data.monthLabel} onChange={(e) => updateRoot({ monthLabel: e.target.value })} placeholder="Например: апрель 2026" />
              <button className="button" onClick={saveMonthToHistory}><Save size={16} /> Сохранить месяц</button>
              <button className="button-outline" onClick={resetAll}>Сбросить всё</button>
            </div>
          </div>
        </div>

        {data.activeTab === 'finance' ? (
          <>
            <div className="grid-4">
              <StatCard title="Доход" value={money(totalIncome)} icon={<TrendingUp size={20} />} />
              <StatCard title="Расход" value={money(totalExpenses)} icon={<TrendingDown size={20} />} />
              <StatCard title="Чистый результат" value={money(net)} icon={<Wallet size={20} />} accent={net >= 0 ? 'good' : 'bad'} />
              <StatCard title="Остаток денег" value={money(closingBalance)} icon={<Landmark size={20} />} accent={closingBalance >= 0 ? 'good' : 'bad'} />
            </div>

            <div className="layout-main">
              <Card title="PnL: ручные доходы" action={<button className="chip-button button" onClick={addIncome}><Plus size={16} /> Добавить</button>}>
                <div className="list">
                  {data.incomes.map((item) => (
                    <div className="row-grid pnl" key={item.id}>
                      <input className="input" value={item.name} onChange={(e) => updateIncome(item.id, 'name', e.target.value)} placeholder="Название" />
                      <input className="input" value={item.amount} onChange={(e) => updateIncome(item.id, 'amount', e.target.value)} placeholder="0" inputMode="decimal" />
                      <button className="button-outline" onClick={() => removeIncome(item.id)} aria-label="Удалить"><Trash2 size={16} /></button>
                    </div>
                  ))}
                  <div className="total-box">Ручные доходы PnL: <strong>{money(data.incomes.reduce((sum, item) => sum + num(item.amount), 0))}</strong></div>
                  <div className="info-box">Поступления из Cash Flow с галочкой «В PnL» автоматически попадут в доходы.</div>
                </div>
              </Card>

              <div className="list">
                <div className="section-actions">
                  <h2 style={{ margin: 0, fontSize: 22 }}>PnL: расходы</h2>
                  <button className="button" onClick={addCategory}><Plus size={16} /> Категория</button>
                </div>
                {expenseCategoryTotals.map((category) => (
                  <Card key={category.id} className="category-card" title={
                    <input className="input" value={category.name} onChange={(e) => updateCategoryName(category.id, e.target.value)} />
                  } action={
                    <div className="category-head-right">
                      <div className="badge">Итого: {money(category.total)}</div>
                      <button className="button-outline" onClick={() => removeCategory(category.id)}><Trash2 size={16} /></button>
                    </div>
                  }>
                    <div className="list">
                      {category.items.map((item) => (
                        <div className="row-grid pnl" key={item.id}>
                          <input className="input" value={item.name} onChange={(e) => updateExpenseItem(category.id, item.id, 'name', e.target.value)} placeholder="Статья расхода" />
                          <input className="input" value={item.amount} onChange={(e) => updateExpenseItem(category.id, item.id, 'amount', e.target.value)} placeholder="0" inputMode="decimal" />
                          <button className="button-outline" onClick={() => removeExpenseItem(category.id, item.id)}><Trash2 size={16} /></button>
                        </div>
                      ))}
                      <button className="button-secondary" onClick={() => addExpenseItem(category.id)}><Plus size={16} /> Добавить статью</button>
                    </div>
                  </Card>
                ))}
              </div>
            </div>

            <Card title="Cash Flow" subtitle="Тут считаются реальные движения денег: сколько было в начале, что пришло и что ушло. Любую статью можно включать или выключать из PnL.">
              <div className="mini-stats" style={{ marginBottom: 16 }}>
                <div>
                  <label className="label">Остаток на начало</label>
                  <input className="input" value={data.cashFlow.openingBalance} onChange={(e) => updateCashFlowField('openingBalance', e.target.value)} placeholder="0" inputMode="decimal" />
                </div>
                <MiniCard title="Поступления" value={money(cashIn)} icon={<TrendingUp size={16} />} />
                <MiniCard title="Списания" value={money(cashOut)} icon={<TrendingDown size={16} />} />
                <MiniCard title="Остаток на конец" value={money(closingBalance)} icon={<ArrowDownUp size={16} />} />
              </div>

              <div className="actions" style={{ marginBottom: 16 }}>
                <button className="button" onClick={() => addCashFlowCategory('inflow')}><Plus size={16} /> Категория поступлений</button>
                <button className="button-secondary" onClick={() => addCashFlowCategory('outflow')}><Plus size={16} /> Категория списаний</button>
              </div>

              <div className="two-col">
                {data.cashFlow.categories.map((category) => (
                  <Card key={category.id} className="category-card" title={
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                      <input className="input" style={{ minWidth: 200 }} value={category.name} onChange={(e) => updateCashFlowCategory(category.id, 'name', e.target.value)} />
                      <div className={`badge ${category.type}`}>{category.type === 'inflow' ? 'Поступления' : 'Списания'}</div>
                    </div>
                  } action={
                    <div className="category-head-right">
                      <div className="badge">Итого: {money(category.items.reduce((sum, item) => sum + num(item.amount), 0))}</div>
                      <button className="button-outline" onClick={() => removeCashFlowCategory(category.id)}><Trash2 size={16} /></button>
                    </div>
                  }>
                    <div className="list">
                      {category.items.map((item) => (
                        <div className="row-grid" key={item.id}>
                          <input className="input" value={item.name} onChange={(e) => updateCashFlowItem(category.id, item.id, 'name', e.target.value)} placeholder="Название" />
                          <input className="input" value={item.amount} onChange={(e) => updateCashFlowItem(category.id, item.id, 'amount', e.target.value)} placeholder="0" inputMode="decimal" />
                          <label className="checkbox-tile">
                            <input type="checkbox" checked={!!item.pnlLinked} onChange={(e) => updateCashFlowItem(category.id, item.id, 'pnlLinked', e.target.checked)} />
                            В PnL
                          </label>
                          <button className="button-outline" onClick={() => removeCashFlowItem(category.id, item.id)}><Trash2 size={16} /></button>
                        </div>
                      ))}
                      <button className="button-secondary" onClick={() => addCashFlowItem(category.id)}><Plus size={16} /> Добавить статью</button>
                    </div>
                  </Card>
                ))}
              </div>
            </Card>

            <div className="chart-grid">
              <Card title="Фильтр по месяцам" subtitle="Можно смотреть всю историю или конкретный месяц.">
                <div style={{ marginBottom: 16 }}>
                  <label className="label">Выбери месяц</label>
                  <select className="select" value={data.selectedHistoryMonth} onChange={(e) => updateRoot({ selectedHistoryMonth: e.target.value })}>
                    {historyOptions.map((option) => <option key={option} value={option}>{option === 'all' ? 'Все месяцы' : option}</option>)}
                  </select>
                </div>
                <div className="chart-wrap">
                  {filteredHistory.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={filteredHistory}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="monthLabel" />
                        <YAxis />
                        <Tooltip formatter={(value) => money(value)} />
                        <Legend />
                        <Bar dataKey="income" name="Доход" fill="#94a3b8" radius={[8, 8, 0, 0]} />
                        <Bar dataKey="expenses" name="Расход" fill="#475569" radius={[8, 8, 0, 0]} />
                        <Bar dataKey="net" name="Чистый результат" fill="#0f172a" radius={[8, 8, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : <div className="empty">Сохрани хотя бы один месяц, и здесь появится сравнение.</div>}
                </div>
                {filteredHistory.length > 0 && (
                  <div className="month-table" style={{ marginTop: 12 }}>
                    {filteredHistory.map((item) => (
                      <div className="month-row" key={item.id}>
                        <div className="month-title">{item.monthLabel}</div>
                        <div className="month-meta">Доход: {money(item.income)} · Расход: {money(item.expenses)} · Результат: {money(item.net)}</div>
                      </div>
                    ))}
                  </div>
                )}
              </Card>

              <Card title="Структура расходов, %" subtitle="Показывает, на что уходит твой расходный пирог.">
                <div className="chart-wrap">
                  {expensePercentData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={expensePercentData} dataKey="value" nameKey="name" outerRadius={100} label={({ value }) => `${value}%`}>
                          {expensePercentData.map((entry, index) => <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />)}
                        </Pie>
                        <Tooltip formatter={(value, _name, item) => [`${value}%`, `${item?.payload?.name} · ${money(item?.payload?.amount || 0)}`]} />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  ) : <div className="empty">Добавь расходы в PnL, и здесь появится процентная диаграмма.</div>}
                </div>
                <div className="legend-list">
                  {expensePercentData.map((item, index) => (
                    <div className="legend-row" key={item.name}>
                      <div className="legend-left"><span className="dot" style={{ background: COLORS[index % COLORS.length] }} /> <span>{item.name}</span></div>
                      <strong>{item.value}% · {money(item.amount)}</strong>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          </>
        ) : (
          <TaskMatrix board={data.taskBoard} addTask={addTask} updateTask={updateTask} removeTask={removeTask} />
        )}
      </div>
    </div>
  )
}

function Card({ title, subtitle, action, children, className = '' }) {
  return (
    <div className={`card ${className}`}>
      {(title || subtitle || action) && (
        <div className="card-header">
          <div className="category-head">
            <div>
              {typeof title === 'string' ? <h3 className="card-title">{title}</h3> : title}
              {subtitle ? <div className="card-subtitle">{subtitle}</div> : null}
            </div>
            {action || null}
          </div>
        </div>
      )}
      <div className="card-content">{children}</div>
    </div>
  )
}

function StatCard({ title, value, icon, accent = 'default' }) {
  return (
    <div className="card stat-card">
      <div>
        <p className="stat-label">{title}</p>
        <p className="stat-value">{value}</p>
      </div>
      <div className={`icon-wrap ${accent}`}>{icon}</div>
    </div>
  )
}

function MiniCard({ title, value, icon }) {
  return (
    <div className="mini-card">
      <div className="mini-top">
        <span className="stat-label">{title}</span>
        <div className="icon-wrap">{icon}</div>
      </div>
      <div className="mini-value">{value}</div>
    </div>
  )
}

function TaskMatrix({ board, addTask, updateTask, removeTask }) {
  const quadrants = [
    { key: 'urgentImportant', title: 'Срочные / важные', subtitle: 'Делать сразу', icon: <BarChart3 size={18} /> },
    { key: 'notUrgentImportant', title: 'Не срочные / важные', subtitle: 'Планировать', icon: <PieChartIcon size={18} /> },
    { key: 'urgentNotImportant', title: 'Срочные / не важные', subtitle: 'Делегировать или упрощать', icon: <LayoutGrid size={18} /> },
    { key: 'notUrgentNotImportant', title: 'Не срочные / не важные', subtitle: 'Убирать', icon: <ArrowDownUp size={18} /> },
  ]

  return (
    <div className="task-grid">
      {quadrants.map((quadrant) => (
        <Card key={quadrant.key} title={quadrant.title} subtitle={quadrant.subtitle} action={<button className="chip-button button" onClick={() => addTask(quadrant.key)}><Plus size={16} /> Добавить</button>}>
          <div className="list">
            {board[quadrant.key].length === 0 ? <div className="empty">Пока пусто</div> : null}
            {board[quadrant.key].map((task) => (
              <div key={task.id} className="row-grid pnl">
                <input className="input" value={task.text} onChange={(e) => updateTask(quadrant.key, task.id, e.target.value)} placeholder="Задача" />
                <div className="badge">{quadrant.subtitle}</div>
                <button className="button-outline" onClick={() => removeTask(quadrant.key, task.id)}><Trash2 size={16} /></button>
              </div>
            ))}
          </div>
        </Card>
      ))}
    </div>
  )
}
