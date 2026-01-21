import { useMemo } from "react";

import Paper from "@mui/material/Paper";
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";
import Box from "@mui/material/Box";

function DayTabs({ selectedDate, onChange }) {
  const days = useMemo(() => {
    const today = new Date();

    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(today);
      date.setDate(today.getDate() + index);

      const isoDate = date.toISOString().split("T")[0];

      return {
        value: isoDate,
        label:
          index === 0
            ? "Today"
            : date.toLocaleDateString("en-US", { weekday: "short" }),
      };
    });
  }, []);

  // Ensure a valid value for MUI Tabs
  const tabValue = selectedDate && days.some((d) => d.value === selectedDate)
    ? selectedDate
    : days[0]?.value;

  return (
    <Paper
      elevation={0}
      sx={{
        border: "1px solid",
        borderColor: "divider",
        borderRadius: 2,
        overflow: "hidden",
      }}
    >
      <Tabs
        value={tabValue}
        onChange={(_, newValue) => onChange(newValue)}
        variant="scrollable"
        scrollButtons="auto"
        aria-label="Select day"
        sx={{
          minHeight: 44,
          "& .MuiTab-root": {
            minHeight: 44,
            textTransform: "none",
            fontWeight: 600,
            px: 2,
          },
        }}
      >
        {days.map((day) => (
          <Tab
            key={day.value}
            value={day.value}
            label={
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                {day.label}
              </Box>
            }
          />
        ))}
      </Tabs>
    </Paper>
  );
}

export default DayTabs;
