import React from "react";
import { Platform, View, TextInput } from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";

export default function DateTimeField({
  mode,
  value,
  onChange,
  style,
}) {
  if (Platform.OS === "web") {
    return (
      <TextInput
        type={mode} // date ou time
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={style}
      />
    );
  }

  return (
    <DateTimePicker
      value={value}
      mode={mode}
      display="default"
      onChange={(event, selectedDate) => {
        if (selectedDate) onChange(selectedDate);
      }}
    />
  );
}
