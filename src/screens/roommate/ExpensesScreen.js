import { useState } from 'react';
import { ScrollView, Text, View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import COLORS from '../../constants/colors';
import TextField from '../../components/TextField';
import OptionChips from '../../components/OptionChips';
import AuthButton from '../../components/AuthButton';
import { ME, MEMBERS, addExpense, balances, formatPKR, nameOf, settleUp, useHousehold } from '../../services/household';
import { AddButton, Card, SmallButton, SummaryCard, ToolScreen, toolStyles } from './components/HouseholdParts';

// Expenses: who paid, who owes whom. Bills are split equally between everyone in the
// house; "Settle up" records a payment that cancels the debt.
//
// HCI notes
//  - The one number that matters (what you owe or are owed) is the biggest thing on the
//    page, in words ("You are owed", "You owe"), not just a colour.
//  - Add form is hidden until needed; errors say what to fix. Amounts are typed as digits only.
const NAMES = MEMBERS.map((m) => m.name);

export default function ExpensesScreen({ navigation }) {
  const { expenses } = useHousehold();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [paidBy, setPaidBy] = useState('You');
  const [tried, setTried] = useState(false);

  const bal = balances(expenses);
  const net = Object.values(bal).reduce((a, b) => a + b, 0);
  const people = Object.entries(bal).filter(([, v]) => Math.abs(v) >= 1);

  const titleErr = tried && title.trim().length < 2 ? 'Say what it was for, e.g. Gas bill' : '';
  const amountErr = tried && !(Number(amount) > 0) ? 'Enter the amount in numbers, e.g. 3500' : '';

  const save = () => {
    setTried(true);
    if (title.trim().length < 2 || !(Number(amount) > 0)) return;
    addExpense({
      title: title.trim(),
      amount: Number(amount),
      paidBy: MEMBERS.find((m) => m.name === paidBy)?.id ?? ME,
      split: MEMBERS.map((m) => m.id),
    });
    setTitle('');
    setAmount('');
    setPaidBy('You');
    setTried(false);
    setOpen(false);
  };

  return (
    <ToolScreen navigation={navigation} title="Expenses">
      <ScrollView contentContainerStyle={toolStyles.content} keyboardShouldPersistTaps="handled">
        <SummaryCard>
          <Text style={styles.label}>{Math.abs(net) < 1 ? 'All settled' : net > 0 ? 'You are owed' : 'You owe'}</Text>
          <Text style={styles.big}>{Math.abs(net) < 1 ? formatPKR(0) : formatPKR(Math.abs(net))}</Text>
        </SummaryCard>

        {people.length > 0 && (
          <>
            <Text style={toolStyles.heading} accessibilityRole="header">Balances</Text>
            {people.map(([pid, v]) => (
              <Card key={pid} style={styles.row}>
                <View style={styles.flex}>
                  <Text style={toolStyles.rowTitle}>{nameOf(pid)}</Text>
                  <Text style={toolStyles.sub}>{v > 0 ? `owes you ${formatPKR(v)}` : `you owe ${formatPKR(-v)}`}</Text>
                </View>
                <SmallButton
                  title={v > 0 ? 'Got it' : 'Pay'}
                  label={v > 0 ? `Mark ${formatPKR(v)} from ${nameOf(pid)} as received` : `Mark ${formatPKR(-v)} to ${nameOf(pid)} as paid`}
                  onPress={() => settleUp(pid, v)}
                />
              </Card>
            ))}
          </>
        )}

        <AddButton label="Add an expense" open={open} onPress={() => setOpen(!open)} />
        {open && (
          <Card style={toolStyles.form}>
            <TextField label="What was it for?" icon="receipt-outline" placeholder="e.g. Gas bill" value={title} onChangeText={setTitle} error={titleErr} />
            <TextField
              label="Amount (PKR)"
              icon="cash-outline"
              placeholder="e.g. 3500"
              keyboardType="number-pad"
              value={amount}
              onChangeText={(v) => setAmount(v.replace(/\D/g, ''))}
              error={amountErr}
              helper="Split equally between all 4 of you."
            />
            <OptionChips label="Who paid?" options={NAMES} value={paidBy} onChange={setPaidBy} />
            <AuthButton title="Save expense" icon="check" variant="primary" onPress={save} />
          </Card>
        )}

        <Text style={toolStyles.heading} accessibilityRole="header">All expenses</Text>
        {expenses.map((e) => {
          const share = e.amount / e.split.length;
          const mine = e.split.includes(ME) ? share : 0;
          return (
            <Card key={e.id} style={styles.row}>
              <View style={styles.tile}>
                <Ionicons name={e.settle ? 'swap-horizontal' : 'receipt-outline'} size={22} color={COLORS.deepBurgundy} />
              </View>
              <View style={styles.flex}>
                <Text style={toolStyles.rowTitle}>{e.title}</Text>
                <Text style={toolStyles.sub}>
                  {nameOf(e.paidBy) === 'You' ? 'You paid' : `${nameOf(e.paidBy)} paid`} · {e.date}
                </Text>
              </View>
              <View style={styles.right}>
                <Text style={toolStyles.rowTitle}>{formatPKR(e.amount)}</Text>
                {!e.settle && <Text style={toolStyles.sub}>Your share {formatPKR(mine)}</Text>}
              </View>
            </Card>
          );
        })}
      </ScrollView>
    </ToolScreen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  label: { fontSize: 15, color: COLORS.muted },
  big: { marginTop: 4, fontSize: 36, fontWeight: '700', color: COLORS.deepBurgundy },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  tile: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.ashGrey },
  right: { alignItems: 'flex-end' },
});
