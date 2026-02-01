import { createContext, useContext, useEffect, useState } from 'react';
import {
    collection,
    query,
    orderBy,
    onSnapshot,
    addDoc,
    updateDoc,
    deleteDoc,
    doc,
    serverTimestamp,
    writeBatch
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from './AuthContext';
import { getExchangeRate } from '../lib/exchangeRate';

const DataContext = createContext();

export function useData() {
    return useContext(DataContext);
}

export function DataProvider({ children }) {
    const { currentUser } = useAuth();
    const [transactions, setTransactions] = useState([]);
    const [accounts, setAccounts] = useState([]);
    const [investments, setInvestments] = useState([]);
    const [recurring, setRecurring] = useState([]);
    const [debts, setDebts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [exchangeRate, setExchangeRate] = useState(33); // Default fallback
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Fetch Exchange Rate
        getExchangeRate().then(rate => {
            if (rate) setExchangeRate(rate);
        });

        if (!currentUser) {
            setTransactions([]);
            setAccounts([]);
            setInvestments([]);
            setRecurring([]);
            setDebts([]);
            setCategories([]);
            setLoading(false);
            return;
        }

        const uid = currentUser.uid;
        const unsubscribers = [];
        let initialLoadsCompleted = 0;
        const totalCollections = 6;

        const checkAllLoaded = () => {
            initialLoadsCompleted++;
            if (initialLoadsCompleted >= totalCollections) {
                setLoading(false);
            }
        };

        // 1. Transactions
        const qTx = query(collection(db, "users", uid, "transactions"), orderBy("date", "desc"));
        unsubscribers.push(onSnapshot(qTx, (snap) => {
            setTransactions(snap.docs.map(d => ({ id: d.id, ...d.data() })));
            checkAllLoaded();
        }));

        // 2. Accounts
        unsubscribers.push(onSnapshot(collection(db, "users", uid, "accounts"), (snap) => {
            setAccounts(snap.docs.map(d => ({ id: d.id, ...d.data() })));
            checkAllLoaded();
        }));

        // 3. Investments
        unsubscribers.push(onSnapshot(collection(db, "users", uid, "investments"), (snap) => {
            setInvestments(snap.docs.map(d => ({ id: d.id, ...d.data() })));
            checkAllLoaded();
        }));

        // 4. Recurring
        unsubscribers.push(onSnapshot(collection(db, "users", uid, "recurring"), (snap) => {
            setRecurring(snap.docs.map(d => ({ id: d.id, ...d.data() })));
            checkAllLoaded();
        }));

        // 5. Debts
        unsubscribers.push(onSnapshot(collection(db, "users", uid, "debts"), (snap) => {
            setDebts(snap.docs.map(d => ({ id: d.id, ...d.data() })));
            checkAllLoaded();
        }));

        // 6. Categories
        unsubscribers.push(onSnapshot(collection(db, "users", uid, "categories"), (snap) => {
            const cats = snap.docs.map(d => ({ id: d.id, ...d.data() }));
            setCategories(cats);
            checkAllLoaded();

            if (snap.empty) {
                const batch = writeBatch(db);
                const defaults = [
                    { id: 'salary', name: 'เงินเดือน', type: 'income', color: '#10b981', icon: 'Briefcase' },
                    { id: 'bonus', name: 'โบนัส', type: 'income', color: '#fbbf24', icon: 'Gift' },
                    { id: 'invest', name: 'การลงทุน', type: 'income', color: '#06b6d4', icon: 'TrendingUp' },
                    { id: 'food', name: 'อาหาร', type: 'expense', color: '#f43f5e', icon: 'Coffee' },
                    { id: 'transport', name: 'เดินทาง', type: 'expense', color: '#f97316', icon: 'Car' },
                    { id: 'shopping', name: 'ช้อปปิ้ง', type: 'expense', color: '#a855f7', icon: 'ShoppingCart' },
                    { id: 'bills', name: 'บิล/น้ำไฟ', type: 'expense', color: '#3b82f6', icon: 'FileText' },
                    { id: 'health', name: 'สุขภาพ', type: 'expense', color: '#ef4444', icon: 'Activity' },
                    { id: 'ent', name: 'บันเทิง', type: 'expense', color: '#ec4899', icon: 'Clapperboard' },
                    { id: 'other', name: 'อื่นๆ', type: 'expense', color: '#64748b', icon: 'Box' }
                ];

                defaults.forEach(c => {
                    batch.set(doc(db, "users", uid, "categories", c.id), {
                        ...c,
                        createdAt: serverTimestamp()
                    });
                });

                batch.commit().catch(e => console.error("Seeding failed", e));
            }
        }));

        return () => {
            unsubscribers.forEach(unsub => unsub());
        };
    }, [currentUser]);

    // CRUD Helpers
    const addData = async (coll, data) => {
        if (!currentUser) return;
        return addDoc(collection(db, "users", currentUser.uid, coll), { ...data, createdAt: serverTimestamp() });
    };

    const updateData = async (coll, id, data) => {
        if (!currentUser) return;
        return updateDoc(doc(db, "users", currentUser.uid, coll, id), data);
    };

    const deleteData = async (coll, id) => {
        if (!currentUser) return;
        return deleteDoc(doc(db, "users", currentUser.uid, coll, id));
    };

    const value = {
        transactions,
        accounts,
        investments,
        recurring,
        debts,
        categories,
        exchangeRate, // Expose rate
        loading,
        addData,
        updateData,
        deleteData
    };

    return (
        <DataContext.Provider value={value}>
            {children}
        </DataContext.Provider>
    );
}
