import React, { useEffect, useMemo, useState } from "react";
import {
  SafeAreaView, View, Text, TextInput, TouchableOpacity, ScrollView,
  StyleSheet, StatusBar, Alert, KeyboardAvoidingView, Platform
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

const STORAGE_KEY = "@auto_manager_v1";
const C = {
  bg: "#090D16", panel: "#121A28", panel2: "#182337", line: "#263449",
  text: "#F4F7FB", muted: "#91A0B5", blue: "#48A7FF", cyan: "#53D6D0",
  green: "#55D69E", orange: "#FFB45E", red: "#FF7185"
};
const money = n => new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR" }).format(Number(n || 0));
const today = () => new Date().toISOString().slice(0, 10);


function Field({ label, value, onChangeText, placeholder, keyboardType = "default" }) {
  return <View style={s.field}>
    <Text style={s.label}>{label}</Text>
    <TextInput value={value} onChangeText={onChangeText} placeholder={placeholder}
      placeholderTextColor={C.muted} keyboardType={keyboardType} style={s.input} />
  </View>;
}
function Picker({ label, options, value, onChange }) {
  return <View style={s.field}>
    <Text style={s.label}>{label}</Text>
    <View style={s.chips}>{options.map(o => <TouchableOpacity key={o.value} onPress={() => onChange(o.value)}
      style={[s.chip, value === o.value && s.chipActive]}>
      <Text style={[s.chipText, value === o.value && s.chipTextActive]}>{o.label}</Text>
    </TouchableOpacity>)}</View>
  </View>;
}
function CarPicker({ cars, value, onChange }) {
  return <View style={s.field}>
    <Text style={s.label}>AUTOMOBILE</Text>
    <View style={s.chips}>{cars.map(c => <TouchableOpacity key={c.id} onPress={() => onChange(c.id)}
      style={[s.chip, value === c.id && s.chipActive]}>
      <Text style={[s.chipText, value === c.id && s.chipTextActive]}>{c.name}</Text>
    </TouchableOpacity>)}</View>
  </View>;
}
function Button({ title, onPress }) {
  return <TouchableOpacity style={s.button} onPress={onPress}><Text style={s.buttonText}>{title}</Text></TouchableOpacity>;
}
function Card({ children, style }) {
  return <View style={[s.card, style]}>{children}</View>;
}

export default function App() {
  const [tab, setTab] = useState("home");
  const [data, setData] = useState({ cars: [], fuels: [], expenses: [] });
  const [ready, setReady] = useState(false);
  const [carName, setCarName] = useState("");
  const [carPlate, setCarPlate] = useState("");
  const [carFuel, setCarFuel] = useState("GPL");
  const [fuelCar, setFuelCar] = useState("");
  const [fuelDate, setFuelDate] = useState(today());
  const [fuelType, setFuelType] = useState("GPL");
  const [fuelLitres, setFuelLitres] = useState("");
  const [fuelPrice, setFuelPrice] = useState("");
  const [fuelKm, setFuelKm] = useState("");
  const [expenseCar, setExpenseCar] = useState("");
  const [expenseTitle, setExpenseTitle] = useState("");
  const [expenseAmount, setExpenseAmount] = useState("");
  const [expenseDate, setExpenseDate] = useState(today());
  const [expenseCategory, setExpenseCategory] = useState("Manutenzione");

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) setData(JSON.parse(raw));
      } catch (e) {
        Alert.alert("Attenzione", "Non è stato possibile leggere i dati salvati.");
      } finally { setReady(true); }
    })();
  }, []);

  useEffect(() => {
    if (ready) AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data)).catch(() => {});
  }, [data, ready]);

  useEffect(() => {
    if (data.cars.length && !fuelCar) setFuelCar(data.cars[0].id);
    if (data.cars.length && !expenseCar) setExpenseCar(data.cars[0].id);
  }, [data.cars, fuelCar, expenseCar]);

  const totalExpenses = useMemo(() =>
    data.expenses.reduce((s, x) => s + Number(x.amount || 0), 0) +
    data.fuels.reduce((s, x) => s + Number(x.total || 0), 0), [data]);

  const monthPrefix = today().slice(0, 7);
  const monthTotal = useMemo(() =>
    data.expenses.filter(x => x.date?.startsWith(monthPrefix)).reduce((s,x)=>s+Number(x.amount||0),0) +
    data.fuels.filter(x => x.date?.startsWith(monthPrefix)).reduce((s,x)=>s+Number(x.total||0),0), [data, monthPrefix]);

  const addCar = () => {
    if (!carName.trim()) return Alert.alert("Manca un dato", "Inserisci il modello dell'auto.");
    const car = { id: String(Date.now()), name: carName.trim(), plate: carPlate.trim().toUpperCase(), fuel: carFuel };
    setData(d => ({ ...d, cars: [...d.cars, car] }));
    setCarName(""); setCarPlate("");
    Alert.alert("Auto aggiunta", "La tua auto è stata salvata nel garage.");
  };

  const addFuel = () => {
    if (!fuelCar || !fuelLitres || !fuelPrice) return Alert.alert("Dati incompleti", "Seleziona un'auto e inserisci litri e prezzo totale.");
    const litres = Number(fuelLitres.replace(",", "."));
    const total = Number(fuelPrice.replace(",", "."));
    if (!(litres > 0) || !(total >= 0)) return Alert.alert("Valori non validi", "Controlla litri e importo.");
    const record = { id: String(Date.now()), carId: fuelCar, date: fuelDate || today(), type: fuelType, litres, total, km: fuelKm ? Number(fuelKm) : null };
    setData(d => ({ ...d, fuels: [record, ...d.fuels] }));
    setFuelLitres(""); setFuelPrice(""); setFuelKm("");
    Alert.alert("Rifornimento salvato", `Totale ${money(total)}`);
  };

  const addExpense = () => {
    if (!expenseCar || !expenseTitle.trim() || !expenseAmount) return Alert.alert("Dati incompleti", "Seleziona un'auto, descrizione e importo.");
    const amount = Number(expenseAmount.replace(",", "."));
    if (!(amount >= 0)) return Alert.alert("Importo non valido", "Inserisci un importo corretto.");
    const record = { id: String(Date.now()), carId: expenseCar, title: expenseTitle.trim(), amount, date: expenseDate || today(), category: expenseCategory };
    setData(d => ({ ...d, expenses: [record, ...d.expenses] }));
    setExpenseTitle(""); setExpenseAmount("");
    Alert.alert("Spesa salvata", `${money(amount)} aggiunti alle spese.`);
  };

  const carLabel = id => data.cars.find(c => c.id === id)?.name || "Auto";
  const deleteCar = id => Alert.alert("Eliminare l'auto?", "I movimenti già registrati resteranno nello storico.", [
    { text: "Annulla", style: "cancel" },
    { text: "Elimina", style: "destructive", onPress: () => setData(d => ({ ...d, cars: d.cars.filter(c => c.id !== id) })) }
  ]);
  const deleteRecord = (kind, id) => Alert.alert("Eliminare il movimento?", "Questa operazione non può essere annullata.", [
    { text: "Annulla", style: "cancel" },
    { text: "Elimina", style: "destructive", onPress: () => setData(d => ({ ...d, [kind]: d[kind].filter(x => x.id !== id) })) }
  ]);

  const Home = () => (
    <>
      <View style={s.hero}>
        <Text style={s.eyebrow}>IL TUO CONTROLLO, AL VOLANTE</Text>
        <Text style={s.heroTitle}>Ciao, automobilista.</Text>
        <Text style={s.heroSub}>Tieni sotto controllo ogni spesa della tua auto.</Text>
        <View style={s.heroStats}>
          <View><Text style={s.heroCaption}>SPESO QUESTO MESE</Text><Text style={s.heroAmount}>{money(monthTotal)}</Text></View>
          <View style={s.heroDivider}/>
          <View><Text style={s.heroCaption}>AUTO NEL GARAGE</Text><Text style={s.heroAmount}>{data.cars.length}</Text></View>
        </View>
      </View>
      <View style={s.sectionHead}><Text style={s.sectionTitle}>Panoramica</Text><Text style={s.muted}>Tutti i movimenti</Text></View>
      <View style={s.statGrid}>
        <Card><Text style={s.statLabel}>Spesa totale</Text><Text style={s.statValue}>{money(totalExpenses)}</Text><Text style={s.statHint}>Dall'inizio</Text></Card>
        <Card><Text style={s.statLabel}>Rifornimenti</Text><Text style={s.statValue}>{data.fuels.length}</Text><Text style={s.statHint}>Registrati</Text></Card>
      </View>
      <View style={s.sectionHead}><Text style={s.sectionTitle}>Accesso rapido</Text></View>
      <View style={s.quickRow}>
        <TouchableOpacity style={s.quick} onPress={() => setTab("fuel")}><Text style={s.quickIcon}>⛽</Text><Text style={s.quickText}>Aggiungi{'\n'}rifornimento</Text></TouchableOpacity>
        <TouchableOpacity style={s.quick} onPress={() => setTab("expenses")}><Text style={s.quickIcon}>＋</Text><Text style={s.quickText}>Registra{'\n'}una spesa</Text></TouchableOpacity>
        <TouchableOpacity style={s.quick} onPress={() => setTab("garage")}><Text style={s.quickIcon}>🚘</Text><Text style={s.quickText}>Il mio{'\n'}garage</Text></TouchableOpacity>
      </View>
      <View style={s.sectionHead}><Text style={s.sectionTitle}>Ultimi movimenti</Text></View>
      <Records compact />
    </>
  );

  const Records = ({ compact = false }) => {
    const records = [
      ...data.fuels.map(x => ({ ...x, kind: "fuel", title: `Rifornimento ${x.type}`, amount: x.total })),
      ...data.expenses.map(x => ({ ...x, kind: "expense", amount: x.amount }))
    ].sort((a,b) => (b.date || "").localeCompare(a.date || ""));
    if (!records.length) return <Card><Text style={s.empty}>Ancora nessun movimento. Registra il primo rifornimento o una spesa.</Text></Card>;
    return <View style={{ gap: 9 }}>{records.slice(0, compact ? 4 : 100).map(r => <Card key={r.id}>
      <View style={s.recordRow}><View style={s.recordIcon}><Text>{r.kind === "fuel" ? "⛽" : "🔧"}</Text></View>
        <View style={{ flex: 1 }}><Text style={s.recordTitle}>{r.title || r.category}</Text><Text style={s.recordMeta}>{carLabel(r.carId)} · {r.date}</Text></View>
        <View style={{ alignItems: "flex-end" }}><Text style={s.recordAmount}>{money(r.amount)}</Text>
          {!compact && <TouchableOpacity onPress={() => deleteRecord(r.kind === "fuel" ? "fuels" : "expenses", r.id)}><Text style={s.deleteText}>Elimina</Text></TouchableOpacity>}
        </View>
      </View>
      {r.kind === "fuel" && <Text style={s.recordMeta}>{r.litres} L · {money(r.total / r.litres)}/L{r.km ? ` · ${r.km.toLocaleString("it-IT")} km` : ""}</Text>}
    </Card>)}</View>;
  };

  if (!ready) return <SafeAreaView style={s.safe}><Text style={s.loading}>AUTO MANAGER</Text></SafeAreaView>;

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar barStyle="light-content" backgroundColor={C.bg}/>
      <View style={s.topbar}><View><Text style={s.brand}>AUTO <Text style={{ color: C.blue }}>MANAGER</Text></Text><Text style={s.brandSub}>DRIVE SMART. SPEND BETTER.</Text></View><View style={s.avatar}><Text style={s.avatarText}>AM</Text></View></View>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
          {tab === "home" && <Home/>}
          {tab === "garage" && <>
            <Text style={s.pageTitle}>Il mio garage</Text><Text style={s.pageSub}>Gestisci le automobili che utilizzi.</Text>
            <Card><Text style={s.cardTitle}>Aggiungi automobile</Text><Field label="MARCA E MODELLO" value={carName} onChangeText={setCarName} placeholder="Es. Dacia Sandero"/>
              <Field label="TARGA (FACOLTATIVA)" value={carPlate} onChangeText={setCarPlate} placeholder="Es. AB123CD"/>
              <Picker label="ALIMENTAZIONE" value={carFuel} onChange={setCarFuel} options={["Benzina","Diesel","GPL","Metano","Ibrida","Elettrica"].map(x=>({label:x,value:x}))}/>
              <Button title="＋  Aggiungi al garage" onPress={addCar}/></Card>
            <View style={s.sectionHead}><Text style={s.sectionTitle}>Le tue auto ({data.cars.length})</Text></View>
            {data.cars.length ? data.cars.map(c=><Card key={c.id}><View style={s.recordRow}><Text style={s.carEmoji}>🚘</Text><View style={{flex:1}}><Text style={s.recordTitle}>{c.name}</Text><Text style={s.recordMeta}>{c.plate || "Targa non inserita"} · {c.fuel}</Text></View><TouchableOpacity onPress={()=>deleteCar(c.id)}><Text style={s.deleteText}>Elimina</Text></TouchableOpacity></View></Card>) : <Card><Text style={s.empty}>Il garage è vuoto. Aggiungi la tua prima automobile.</Text></Card>}
          </>}
          {tab === "fuel" && <>
            <Text style={s.pageTitle}>Nuovo rifornimento</Text><Text style={s.pageSub}>Registra il carburante e monitora i costi.</Text>
            <Card><CarPicker cars={data.cars} value={fuelCar} onChange={setFuelCar}/>
              <Picker label="CARBURANTE" value={fuelType} onChange={setFuelType} options={["GPL","Benzina","Diesel","Metano","Elettrico"].map(x=>({label:x,value:x}))}/>
              <Field label="DATA (AAAA-MM-GG)" value={fuelDate} onChangeText={setFuelDate} placeholder="2026-12-20"/>
              <Field label="LITRI / kWh" value={fuelLitres} onChangeText={setFuelLitres} placeholder="Es. 32,5" keyboardType="decimal-pad"/>
              <Field label="TOTALE PAGATO (€)" value={fuelPrice} onChangeText={setFuelPrice} placeholder="Es. 25,00" keyboardType="decimal-pad"/>
              <Field label="CHILOMETRAGGIO (FACOLTATIVO)" value={fuelKm} onChangeText={setFuelKm} placeholder="Es. 45200" keyboardType="numeric"/>
              <Button title="Salva rifornimento" onPress={addFuel}/>
              {!!fuelLitres && !!fuelPrice && Number(fuelLitres.replace(",",".")) > 0 && <Text style={s.calculated}>Prezzo unitario: {money(Number(fuelPrice.replace(",","."))/Number(fuelLitres.replace(",",".")))}/L</Text>}
            </Card>
          </>}
          {tab === "expenses" && <>
            <Text style={s.pageTitle}>Registra una spesa</Text><Text style={s.pageSub}>Tutte le spese dell'auto, in un unico posto.</Text>
            <Card><CarPicker cars={data.cars} value={expenseCar} onChange={setExpenseCar}/>
              <Picker label="CATEGORIA" value={expenseCategory} onChange={setExpenseCategory} options={["Manutenzione","Assicurazione","Bollo","Revisione","Pneumatici","Parcheggio","Altro"].map(x=>({label:x,value:x}))}/>
              <Field label="DESCRIZIONE" value={expenseTitle} onChangeText={setExpenseTitle} placeholder="Es. Tagliando annuale"/>
              <Field label="IMPORTO (€)" value={expenseAmount} onChangeText={setExpenseAmount} placeholder="Es. 180,00" keyboardType="decimal-pad"/>
              <Field label="DATA (AAAA-MM-GG)" value={expenseDate} onChangeText={setExpenseDate} placeholder="2026-12-20"/>
              <Button title="Salva spesa" onPress={addExpense}/>
            </Card>
          </>}
          {tab === "history" && <>
            <Text style={s.pageTitle}>Cronologia</Text><Text style={s.pageSub}>Rifornimenti e spese registrate.</Text><Records/>
          </>}
          <Text style={s.footer}>AUTO MANAGER 1.0 · I tuoi dati restano sul dispositivo</Text>
        </ScrollView>
      </KeyboardAvoidingView>
      <View style={s.nav}>
        {[["home","⌂","Home"],["garage","🚘","Garage"],["fuel","⛽","Carburante"],["expenses","＋","Spese"],["history","▤","Storico"]].map(([key,icon,label])=><TouchableOpacity key={key} style={s.navItem} onPress={()=>setTab(key)}><Text style={[s.navIcon,tab===key&&s.navActive]}>{icon}</Text><Text style={[s.navLabel,tab===key&&s.navActive]}>{label}</Text></TouchableOpacity>)}
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe:{flex:1,backgroundColor:C.bg}, loading:{color:C.text,fontSize:22,fontWeight:"800",margin:30},
  topbar:{height:66,paddingHorizontal:20,flexDirection:"row",alignItems:"center",justifyContent:"space-between",borderBottomWidth:1,borderColor:C.line},
  brand:{color:C.text,fontSize:19,fontWeight:"900",letterSpacing:1.3},brandSub:{color:C.muted,fontSize:8,letterSpacing:2,marginTop:3},
  avatar:{width:37,height:37,borderRadius:13,backgroundColor:C.panel2,alignItems:"center",justifyContent:"center",borderWidth:1,borderColor:C.line},avatarText:{color:C.blue,fontWeight:"900"},
  content:{padding:18,paddingBottom:30,gap:14},hero:{backgroundColor:"#12243B",borderRadius:22,padding:20,borderWidth:1,borderColor:"#24476B"},
  eyebrow:{color:C.cyan,fontSize:9,fontWeight:"800",letterSpacing:1.8},heroTitle:{color:C.text,fontSize:25,fontWeight:"800",marginTop:12},heroSub:{color:"#A9BCD1",fontSize:12,marginTop:5},
  heroStats:{flexDirection:"row",alignItems:"center",marginTop:24,gap:18},heroCaption:{color:"#91A9C3",fontSize:9,fontWeight:"700",letterSpacing:1},heroAmount:{color:C.text,fontSize:22,fontWeight:"800",marginTop:5},heroDivider:{height:37,width:1,backgroundColor:"#31516F"},
  sectionHead:{flexDirection:"row",alignItems:"center",justifyContent:"space-between",marginTop:8},sectionTitle:{color:C.text,fontSize:16,fontWeight:"800"},muted:{color:C.muted,fontSize:11},
  statGrid:{flexDirection:"row",gap:10},card:{backgroundColor:C.panel,borderWidth:1,borderColor:C.line,borderRadius:16,padding:15,flex:1},
  statLabel:{color:C.muted,fontSize:11},statValue:{color:C.text,fontSize:19,fontWeight:"800",marginTop:8},statHint:{color:C.muted,fontSize:10,marginTop:4},
  quickRow:{flexDirection:"row",gap:9},quick:{flex:1,backgroundColor:C.panel,borderWidth:1,borderColor:C.line,borderRadius:15,padding:13,minHeight:100,justifyContent:"space-between"},quickIcon:{fontSize:21},quickText:{color:C.text,fontWeight:"700",fontSize:11,lineHeight:16},
  pageTitle:{color:C.text,fontSize:25,fontWeight:"900",marginTop:5},pageSub:{color:C.muted,fontSize:12,marginTop:-8,marginBottom:4},
  cardTitle:{color:C.text,fontWeight:"800",fontSize:15,marginBottom:8},field:{marginTop:12},label:{color:C.muted,fontSize:9,fontWeight:"800",letterSpacing:1.2,marginBottom:7},
  input:{backgroundColor:C.panel2,borderWidth:1,borderColor:C.line,borderRadius:11,color:C.text,paddingHorizontal:13,paddingVertical:12,fontSize:14},
  chips:{flexDirection:"row",flexWrap:"wrap",gap:7},chip:{paddingHorizontal:11,paddingVertical:9,borderRadius:9,backgroundColor:C.panel2,borderWidth:1,borderColor:C.line},chipActive:{backgroundColor:"#173A5B",borderColor:C.blue},chipText:{color:C.muted,fontSize:11,fontWeight:"700"},chipTextActive:{color:"#B9E0FF"},
  button:{backgroundColor:C.blue,borderRadius:12,padding:14,alignItems:"center",marginTop:18},buttonText:{color:"#06111E",fontWeight:"900",fontSize:13},
  recordRow:{flexDirection:"row",alignItems:"center",gap:11},recordIcon:{width:37,height:37,borderRadius:12,backgroundColor:C.panel2,alignItems:"center",justifyContent:"center"},recordTitle:{color:C.text,fontSize:13,fontWeight:"800"},recordMeta:{color:C.muted,fontSize:10,marginTop:4},recordAmount:{color:C.text,fontWeight:"800",fontSize:13},deleteText:{color:C.red,fontSize:10,marginTop:5,fontWeight:"700"},
  empty:{color:C.muted,fontSize:12,lineHeight:18},carEmoji:{fontSize:25,width:38},calculated:{color:C.green,fontSize:12,marginTop:12,fontWeight:"700"},
  footer:{color:"#536176",fontSize:9,textAlign:"center",marginTop:14,letterSpacing:1},nav:{height:67,backgroundColor:"#0E1521",borderTopWidth:1,borderColor:C.line,flexDirection:"row",justifyContent:"space-around",alignItems:"center",paddingBottom:5},
  navItem:{flex:1,alignItems:"center",gap:3},navIcon:{color:C.muted,fontSize:18},navLabel:{color:C.muted,fontSize:9,fontWeight:"700"},navActive:{color:C.blue}
});
