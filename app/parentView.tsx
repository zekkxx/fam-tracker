import { Modal, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";

import { Dropdown } from "react-native-element-dropdown";
import ThemedButton from "../components/ThemedButton";
import { useEffect } from "react";
import { useSQLiteContext } from "expo-sqlite";
import { useState } from "react";

const ParentView = () => {
  const db = useSQLiteContext();
  const [childListLoading, setChildListLoading] = useState(false);
  const [allowanceListLoading, setAllowanceListLoading] = useState(false);
  const [logListLoading, setLogListLoading] = useState(false);

  const [childList, setChildList] = useState<{ label: string; value: number }[]>([]);
  const [allowanceList, setAllowanceList] = useState<{ label: string; value: number; amount: number }[]>([]);
  const [logList, setLogList] = useState<{ adjustment: number; reason: string; timestamp: Date }[]>([]);

  const [selectedChildValue, setSelectedChildValue] = useState<number | null>(null);
  const [selectedAllowanceValue, setSelectedAllowanceValue] = useState<number | null>(null);

  const [newChildModalOpen, setNewChildModalOpen] = useState(false);
  const [newAllowanceModalOpen, setNewAllowanceModalOpen] = useState(false);
  const [adjustAllowanceModalMode, setAdjustAllowanceModalMode] = useState("");
  const [showFullLog, setShowFullLog] = useState(false);

  const [newChildName, setNewChildName] = useState("");
  const [newAllowanceName, setNewAllowanceName] = useState("");
  const [newAllowanceAmount, setNewAllowanceAmount] = useState("");
  const [adjustAllowanceAmount, setAdjustAllowanceAmount] = useState("");
  const [adjustAllowanceReason, setAdjustAllowanceReason] = useState("");

  const getChildList = async () => {
    setChildListLoading(true);
    try {
      const result = await db.getAllAsync<{ id: number; name: string }>("SELECT id, name FROM children");
      if(result.length > 0) {
        setChildList(result.map(child => ({ label: child.name, value: child.id })));
        setSelectedChildValue(result[0].id);
      }
    } catch (error) {
      console.error("Failed to fetch child list:", error);
    } finally {
      setChildListLoading(false);
    }
  }

  const getAllowanceList = async (childId: number, currentAllowanceValue?: number) => {
    setAllowanceListLoading(true);
    try {
      const result = await db.getAllAsync<{ id: number; name: string; amount: number }>
        ("SELECT id, name, amount FROM allowances WHERE child_id = ?", [childId]);
      if(result.length > 0) {
        setAllowanceList(result.map(allowance => ({ label: allowance.name, value: allowance.id, amount: allowance.amount })));
        setSelectedAllowanceValue(currentAllowanceValue ?? result[0].id);
      }
    } catch (error) {
      console.error("Failed to fetch allowance list:", error);
    } finally {
      setAllowanceListLoading(false);
    }
  }

  const getLogList = async (allowanceId: number) => {
    setLogListLoading(true);
    try {
      const result = await db.getAllAsync<{ adjustment: number; reason: string; timestamp: Date }>
        ("SELECT adjustment, reason, timestamp FROM logs WHERE allowance_id = ? ORDER BY timestamp DESC", [allowanceId]);
      if(result.length > 0) {
        setLogList(result.map(log => ({ ...log, timestamp: new Date(log.timestamp) })));
      }
    } catch (error) {
      console.error("Failed to fetch log list:", error);
    } finally {
      setLogListLoading(false);
    }
  }

  const handleToggleNewChildModal = () => {
    setNewChildModalOpen(!newChildModalOpen);
    setNewChildName("");
  };

  const handleToggleNewAllowanceModal = () => {
    setNewAllowanceModalOpen(!newAllowanceModalOpen);
    setNewAllowanceName("");
  };

  const handleAddNewChild = async (newName: string) => {
    if(newName.trim() === "") {
      return;
    }
    try {
      await db.runAsync("INSERT INTO children (name) VALUES (?)", [newName]);
    } catch (error) {
      console.error("Failed to add new child:", error);
    } finally {
      handleToggleNewChildModal();
      getChildList();
    }
  };

  const handleAddNewAllowance = async (childId: number, newName: string, newAmount?: number) => {
    if(newName.trim() === "" || childId === null) {
      return;
    }
    try {
      const startingBalance = newAmount ?? 0;
      await db.withTransactionAsync(async () => {
        const result = await db.runAsync("INSERT INTO allowances (name, amount, child_id) VALUES (?, ?, ?)", [newName, startingBalance, childId]);;
        await db.runAsync("INSERT INTO logs (allowance_id, adjustment, reason, timestamp) VALUES (?, ?, ?, ?)", [result.lastInsertRowId, startingBalance, "Initial amount", new Date().toISOString()]);
      });
    } catch (error) {
      console.error("Failed to add new allowance:", error);
    } finally {
      handleToggleNewAllowanceModal();
      if(childId !== null) {
        getAllowanceList(childId);
      }
    }
  };

  const handleToggleAdjustAllowanceModal = (mode: string) => {
    if(mode === "" || mode === "withdraw" || mode === "deposit") {
      setAdjustAllowanceModalMode(mode);
      setAdjustAllowanceAmount("");
      setAdjustAllowanceReason("");
    }
  }

  const handleAdjustAllowance = async (allowanceId: number, amount: number, reason: string) => {
    if(allowanceId === null || amount === null || reason.trim() === "") {
      return;
    }
    try {
      await db.withTransactionAsync(async () => {
        await db.runAsync("UPDATE allowances SET amount = amount + ? WHERE id = ?", [amount, allowanceId]);
        await db.runAsync("INSERT INTO logs (allowance_id, adjustment, reason, timestamp) VALUES (?, ?, ?, ?)", [allowanceId, amount, reason, new Date().toISOString()]);
      });
    } catch (error) {
      console.error("Failed to adjust allowance:", error);
    } finally {
      handleToggleAdjustAllowanceModal("");
      if(selectedChildValue !== null) {
        getAllowanceList(selectedChildValue, allowanceId);
      }
      getLogList(allowanceId);
    }
  };

  useEffect(() => {
    getChildList();
  }, []);

  useEffect(() => {
    if(selectedChildValue !== null) {
      getAllowanceList(selectedChildValue);
    }
  }, [selectedChildValue]);

  useEffect(() => {
    if(selectedAllowanceValue !== null) {
      getLogList(selectedAllowanceValue);
    }
  }, [selectedAllowanceValue]);

  return (
    <View style={styles.container}>
      <View style={styles.dropdownRow}>
        <Dropdown
          style={[styles.dropdown, childList.length === 0 && { backgroundColor: "#e0e0e0" }]}
          placeholderStyle={styles.placeholderStyle}
          selectedTextStyle={styles.selectedTextStyle}
          data={childList}
          value={selectedChildValue}
          labelField="label"
          valueField="value"
          placeholder={childListLoading ? "Loading..." : childList.length > 0 && "Select Child" || "No Children Available"}
          disable={childList.length === 0}
          onChange={item => {
            setSelectedChildValue(item.value);
          }}
        />
        <ThemedButton
          onPress={handleToggleNewChildModal}
          title="+"
          style={styles.dropdownButton}
        />
      </View>
      <View style={styles.dropdownRow}>
        <Dropdown
          style={[styles.dropdown, allowanceList.length === 0 && { backgroundColor: "#e0e0e0" }]}
          placeholderStyle={styles.placeholderStyle}
          selectedTextStyle={styles.selectedTextStyle}
          data={allowanceList}
          value={selectedAllowanceValue}
          labelField="label"
          valueField="value"
          placeholder={allowanceListLoading ? "Loading..." : allowanceList.length > 0 && "Select Allowance" || "No Allowances Available"}
          disable={allowanceList.length === 0}
          onChange={item => {
            setSelectedAllowanceValue(item.value);
          }}
        />
        <ThemedButton
          onPress={handleToggleNewAllowanceModal}
          title="+"
          disabled={selectedChildValue === null}
          style={styles.dropdownButton}
        />
      </View>

      <View style={styles.allowanceRow}>
        <ThemedButton
          onPress={() => handleToggleAdjustAllowanceModal("withdraw")}
          title="-"
          disabled={selectedAllowanceValue === null}
          style={{
            width: 30,
            backgroundColor: "red",
            alignItems: "center"
          }}
        />
        <Text>{`$${allowanceList.length > 0 && selectedAllowanceValue !== null ? allowanceList.find(item => item.value === selectedAllowanceValue)?.amount : 0}`}</Text>
        <ThemedButton
          onPress={() => handleToggleAdjustAllowanceModal("deposit")}
          title="+"
          disabled={selectedAllowanceValue === null}
          style={{
            width: 30,
            backgroundColor: "green",
            alignItems: "center"
          }}
        />
      </View>

      <View style={styles.logContainer}>
        {logList.length > 0 ? (
          <>
            <ScrollView style={showFullLog ? styles.fullLogScroll : undefined}>
              {(showFullLog ? logList : logList.slice(0, 5)).map(({adjustment, reason, timestamp}, index) => (
                <Text key={index}>
                  {`Adjustment: ${adjustment}, Reason: ${reason}, Timestamp: ${timestamp.toLocaleString("en-US")}`}
                </Text>
              ))}
            </ScrollView>
            {logList.length > 5 && (
              <ThemedButton
                onPress={() => setShowFullLog((prev) => !prev)}
                title={showFullLog ? "Show Recent 5" : `View Full Log (${logList.length})`}
                style={{ alignItems: "center", backgroundColor: "#007AFF", marginTop: 10 }}
              />
            )}
          </>
        ) : (
          <Text>No logs available</Text>
        )}
      </View>

      <Modal
        visible={newChildModalOpen}
        animationType="fade"
        transparent={true}
        onRequestClose={handleToggleNewChildModal}
      >
        <View style={styles.modal}>
          <View style={{ backgroundColor: "white", padding: 20, borderRadius: 8 }}>
            <Text>Add New Child</Text>
            <TextInput
              style={styles.textInput}
              placeholder="Child Name"
              value={newChildName}
              onChangeText={setNewChildName}
            />
            <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 10 }}>
              <ThemedButton
                onPress={handleToggleNewChildModal}
                title="Cancel"
                style={{ alignItems: "center", backgroundColor: "red", margin: 3 }}
              />
              <ThemedButton
                onPress={() => handleAddNewChild(newChildName)}
                title="Add"
                style={{ alignItems: "center", backgroundColor: "green", margin: 3 }}
              />
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        visible={newAllowanceModalOpen}
        animationType="fade"
        transparent={true}
        onRequestClose={handleToggleNewAllowanceModal}
      >
        <View style={styles.modal}>
          <View style={styles.newChildModal}>
            <Text>Add New Allowance for {childList.find(child => child.value === selectedChildValue)?.label || "Unknown Child"}</Text>
            <TextInput
              style={styles.textInput}
              placeholder="Allowance Name"
              value={newAllowanceName}
              onChangeText={setNewAllowanceName}
            />
            <TextInput
              style={styles.textInput}
              placeholder="Allowance Amount"
              inputMode="numeric"
              keyboardType="number-pad"
              value={newAllowanceAmount}
              onChangeText={setNewAllowanceAmount}
            />
            <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 10 }}>
              <ThemedButton
                onPress={handleToggleNewAllowanceModal}
                title="Cancel"
                style={{ alignItems: "center", backgroundColor: "red", margin: 3 }}
              />
              <ThemedButton
                onPress={() => {
                  if (selectedChildValue === null) {
                    return;
                  }
                  handleAddNewAllowance(selectedChildValue, newAllowanceName, parseFloat(newAllowanceAmount))
                }}
                title="Add"
                style={{ alignItems: "center", backgroundColor: "green", margin: 3 }}
              />
            </View>
          </View>
        </View>
      </Modal>
      
      <Modal
        visible={adjustAllowanceModalMode !== ""}
        animationType="fade"
        transparent={true}
        onRequestClose={() =>handleToggleAdjustAllowanceModal("")}
      >
        <View style={styles.modal}>
          <View style={styles.newAllowanceModal}>
            <Text>Adjust Allowance: {adjustAllowanceModalMode}</Text>
            <TextInput
              style={styles.textInput}
              placeholder="Adjustment Amount"
              inputMode="numeric"
              keyboardType="number-pad"
              value={adjustAllowanceAmount}
              onChangeText={setAdjustAllowanceAmount}
            />
            <TextInput
              style={styles.textInput}
              placeholder="Reason"
              value={adjustAllowanceReason}
              onChangeText={setAdjustAllowanceReason}
            />
            <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 10 }}>
              <ThemedButton
                onPress={() => handleToggleAdjustAllowanceModal("")}
                title="Cancel"
                style={{ alignItems: "center", backgroundColor: "red", margin: 3 }}
              />
              <ThemedButton
                onPress={() => {
                  if (selectedChildValue === null || selectedAllowanceValue === null) {
                    return;
                  }
                  const finalAdjustmentAmount = Math.abs(+adjustAllowanceAmount) * (adjustAllowanceModalMode === "withdraw" ? -1 : 1);
                  handleAdjustAllowance(selectedAllowanceValue, finalAdjustmentAmount, adjustAllowanceReason);
                }}
                title="Submit"
                style={{ alignItems: "center", backgroundColor: "green", margin: 3 }}
              />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default ParentView;

const styles = StyleSheet.create({
  allowanceRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: "50%",
    marginVertical: 20,
  },
  container: {
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  dropdown: {
    height: 50,
    borderColor: "gray",
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 8,
    backgroundColor: "#fff",
    width: "70%",
  },
  dropdownButton: {
    marginLeft: 5,
    height: 50,
    width: 40,
    backgroundColor: "blue",
    alignItems: "center",
    justifyContent: "center",
  },
  dropdownRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-evenly",
    marginVertical: 10,
  },
  placeholderStyle: {
    fontSize: 16,
  },
  selectedTextStyle: {
    fontSize: 16,
  },
  logContainer: {
    width: "85%",
    marginVertical: 20,
    borderRadius: 3,
    borderWidth: 2,
    borderColor: "black",
    padding: 10,
  },
  fullLogScroll: {
    maxHeight: 240,
  },
  modal: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.5)"
  },
  newChildModal: {
    backgroundColor: "white",
    padding: 20,
    borderRadius: 8,
  },
  newAllowanceModal: {
    backgroundColor: "white",
    padding: 20,
    borderRadius: 8,
  },
  textInput: {
    height: 40,
    borderColor: "gray",
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 8,
    marginTop: 10
  },
});