import React, { useState } from 'react';
import { 
  StyleSheet, Text, View, ScrollView, TextInput, 
  TouchableOpacity, SafeAreaView, StatusBar, Dimensions, Alert
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LineChart } from 'react-native-chart-kit';

const { width } = Dimensions.get('window');

// TypeScript Interface for strict typing
interface Transaction {
  id: string;
  title: string;
  amount: number;
  category: string;
  type: 'income' | 'expense';
  date: string;
}

export default function SmartExpenseTracker() {
  const [description, setDescription] = useState<string>('');
  const [amount, setAmount] = useState<string>('');
  const [category, setCategory] = useState<string>('Food');
  
  // Initial demo data to showcase layout working properly
  const [transactions, setTransactions] = useState<Transaction[]>([
    { id: '1', title: 'Freelance Project', amount: 25000, category: 'Salary', type: 'income', date: '24/05' },
    { id: '2', title: 'Grocery Shopping', amount: 3500, category: 'Food', type: 'expense', date: '24/05' },
    { id: '3', title: 'Electricity Bill', amount: 4200, category: 'Bills', type: 'expense', date: '23/05' },
  ]);

  // Math logic for automatic balance cards update
  const totalIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((acc, curr) => acc + curr.amount, 0);

  const totalExpense = transactions
    .filter(t => t.type === 'expense')
    .reduce((acc, curr) => acc + curr.amount, 0);

  const currentBalance = totalIncome - totalExpense;

  // Function to push new entry into list securely
  const handleAddTransaction = (type: 'income' | 'expense') => {
    if (!description.trim() || !amount.trim()) {
      Alert.alert("Input Error", "Please fill out description and amount completely.");
      return;
    }

    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      Alert.alert("Invalid Amount", "Please enter a valid numeric number.");
      return;
    }

    const newTransaction: Transaction = {
      id: Math.random().toString(36).substr(2, 9),
      title: description,
      amount: parsedAmount,
      category: category,
      type: type,
      date: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'numeric' })
    };

    setTransactions([newTransaction, ...transactions]);
    setDescription('');
    setAmount('');
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      
      {/* APP TOP BAR */}
      <View style={styles.header}>
        <View>
          <Text style={styles.welcomeText}>Wallet Hub</Text>
          <Text style={styles.subText}>Smart Expense Tracker</Text>
        </View>
        <TouchableOpacity style={styles.walletIcon}>
          <Ionicons name="wallet-outline" size={24} color="#1A1A1A" />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 50 }}>
        
        {/* DASHBOARD TOTAL BALANCE CARD */}
        <View style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>Total Balance</Text>
          <Text style={styles.balanceAmount}>Rs. {currentBalance}</Text>
          
          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Ionicons name="arrow-down-circle" size={22} color="#2ECC71" />
              <View style={{ marginLeft: 8 }}>
                <Text style={styles.statLabel}>Income</Text>
                <Text style={[styles.statValue, { color: '#2ECC71' }]}>Rs. {totalIncome}</Text>
              </View>
            </View>
            
            <View style={[styles.statBox, { borderLeftWidth: 1, borderColor: 'rgba(255,255,255,0.1)' }]}>
              <Ionicons name="arrow-up-circle" size={22} color="#FF3B30" />
              <View style={{ marginLeft: 8 }}>
                <Text style={styles.statLabel}>Expenses</Text>
                <Text style={[styles.statValue, { color: '#FF3B30' }]}>Rs. {totalExpense}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* ANALYTICS GRAPH DISPLAY */}
        <Text style={styles.sectionTitle}>Expense Analytics</Text>
        <View style={styles.chartWrapper}>
          <LineChart
            data={{
              labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
              datasets: [{ data: [5000, 12000, 8000, 15000, 9000, totalExpense > 0 ? totalExpense : 2000] }]
            }}
            width={width - 40}
            height={180}
            chartConfig={{
              backgroundColor: '#fff',
              backgroundGradientFrom: '#fff',
              backgroundGradientTo: '#fff',
              decimalPlaces: 0,
              color: (opacity = 1) => `rgba(93, 95, 239, ${opacity})`,
              labelColor: (opacity = 1) => `rgba(142, 142, 147, ${opacity})`,
              style: { borderRadius: 16 },
              propsForDots: { r: '4', strokeWidth: '2', stroke: '#5D5FEF' }
            }}
            bezier
            style={{ borderRadius: 16 }}
          />
        </View>

        {/* SECURE INPUT FORM */}
        <Text style={styles.sectionTitle}>Add New Transaction</Text>
        <View style={styles.formCard}>
          <TextInput 
            placeholder="Description (e.g., Laptop Repair, Petrol)" 
            style={styles.input}
            value={description}
            onChangeText={setDescription}
          />
          <TextInput 
            placeholder="Amount (Rs.)" 
            keyboardType="numeric" 
            style={styles.input}
            value={amount}
            onChangeText={setAmount}
          />
          
          {/* CATEGORY FAST SELECTOR */}
          <View style={styles.categoryContainer}>
            {['Food', 'Salary', 'Bills', 'Entertainment'].map((cat) => (
              <TouchableOpacity 
                key={cat} 
                onPress={() => setCategory(cat)} 
                style={[styles.categoryBadge, category === cat && styles.activeCategoryBadge]}
              >
                <Text style={[styles.categoryText, category === cat && { color: '#fff' }]}>{cat}</Text>
              </TouchableOpacity>
            ))}
          </View>
          
          <View style={styles.formButtonsRow}>
            <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#2ECC71' }]} onPress={() => handleAddTransaction('income')}>
              <Text style={styles.btnText}>+ Income</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#FF3B30' }]} onPress={() => handleAddTransaction('expense')}>
              <Text style={styles.btnText}>- Expense</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* REAL-TIME TRANSACTION HISTORY LIST */}
        <Text style={styles.sectionTitle}>Recent History</Text>
        <View style={{ paddingHorizontal: 20 }}>
          {transactions.map((item) => (
            <View key={item.id} style={styles.historyCard}>
              <View style={styles.historyIconWrapper}>
                <Ionicons 
                  name={item.type === 'income' ? "arrow-down" : "arrow-up"} 
                  size={20} 
                  color={item.type === 'income' ? "#2ECC71" : "#FF3B30"} 
                />
              </View>
              <View style={{ flex: 1, marginLeft: 15 }}>
                <Text style={styles.historyTitle}>{item.title}</Text>
                <Text style={styles.historyMeta}>{item.category} • {item.date}</Text>
              </View>
              <Text style={[styles.historyAmount, { color: item.type === 'income' ? '#2ECC71' : '#FF3B30' }]}>
                {item.type === 'income' ? '+' : '-'} Rs. {item.amount}
              </Text>
            </View>
          ))}
          {transactions.length === 0 && (
            <Text style={styles.emptyText}>No data logs created yet.</Text>
          )}
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 40, paddingBottom: 15 },
  welcomeText: { fontSize: 24, fontWeight: 'bold', color: '#1A1A1A' },
  subText: { fontSize: 13, color: '#8E8E93', marginTop: 2 },
  walletIcon: { padding: 10, backgroundColor: '#fff', borderRadius: 14, elevation: 1 },
  balanceCard: { backgroundColor: '#1A1A1A', margin: 20, padding: 25, borderRadius: 24, elevation: 4 },
  balanceLabel: { color: 'rgba(255,255,255,0.6)', fontSize: 14 },
  balanceAmount: { color: '#fff', fontSize: 34, fontWeight: 'bold', marginTop: 5 },
  statsRow: { flexDirection: 'row', marginTop: 20, paddingTop: 15, borderTopWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  statBox: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  statLabel: { color: 'rgba(255,255,255,0.5)', fontSize: 12 },
  statValue: { fontSize: 16, fontWeight: 'bold', marginTop: 2 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', marginHorizontal: 20, marginTop: 22, marginBottom: 12, color: '#1A1A1A' },
  chartWrapper: { backgroundColor: '#fff', marginHorizontal: 20, padding: 10, borderRadius: 22, elevation: 1, alignItems: 'center' },
  formCard: { backgroundColor: '#fff', marginHorizontal: 20, padding: 20, borderRadius: 22, elevation: 1 },
  input: { backgroundColor: '#F2F2F7', padding: 15, borderRadius: 12, fontSize: 15, marginBottom: 12, color: '#1A1A1A' },
  categoryContainer: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 15, justifyContent: 'space-between' },
  categoryBadge: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, backgroundColor: '#F2F2F7', marginBottom: 5 },
  activeCategoryBadge: { backgroundColor: '#5D5FEF' },
  categoryText: { color: '#8E8E93', fontSize: 13, fontWeight: '600' },
  formButtonsRow: { flexDirection: 'row', justifyContent: 'space-between' },
  actionBtn: { flex: 1, padding: 15, borderRadius: 12, alignItems: 'center', marginHorizontal: 5 },
  btnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  historyCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', padding: 15, borderRadius: 18, marginBottom: 10, elevation: 0.5 },
  historyIconWrapper: { width: 44, height: 44, borderRadius: 14, backgroundColor: '#F2F2F7', justifyContent: 'center', alignItems: 'center' },
  historyTitle: { fontSize: 16, fontWeight: '600', color: '#1A1A1A' },
  historyMeta: { fontSize: 12, color: '#8E8E93', marginTop: 3 },
  historyAmount: { fontSize: 16, fontWeight: 'bold' },
  emptyText: { textAlign: 'center', color: '#8E8E93', marginTop: 15 }
});