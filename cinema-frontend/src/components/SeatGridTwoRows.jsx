import Button from "@mui/material/Button";
import Box from "@mui/material/Box";

export function SeatGridTwoRows({ seats, selectedSeats, takenSeats, availableSeats, onToggleSeat, currentCustomerId, actionMode }) {
  const renderSeat = (seat) => {
    const isSelected = selectedSeats.includes(seat);
    // takenSeats is now a Map<number, { customerId, reservationId }>
    const info = takenSeats?.get ? takenSeats.get(seat) : undefined;
    const ownerId = info?.customerId;
    const isTaken = ownerId != null;
    const isMine = isTaken && ownerId === currentCustomerId;

    // Disable rules depend on the first action the user started with:
    // - book mode: only free seats can be selected
    // - delete mode: only seats owned by the current user can be selected
    // - null: allow either (mode will be decided on first click in parent)
    const disabledByMode =
      actionMode === "book"
        ? isTaken // cannot click taken seats in book mode
        : actionMode === "delete"
          ? !isMine // only mine can be clicked in delete mode
          : false;

    const disabled = availableSeats === 0 || disabledByMode || (isTaken && !isMine && actionMode !== "delete") || isMine && actionMode === "book";

    // Visual styles: seats reserved by current user are shown as contained-success (distinct),
    // seats reserved by others are disabled with reduced opacity.
    const variant = isSelected ? "contained" : isMine ? "contained" : "outlined";
    const colorProp = actionMode === "delete"
      ? (isSelected ? "error" : isMine ? "success" : undefined)
      : (isMine ? "success" : isSelected ? "primary" : undefined);

    return (
      <Button
        key={seat}
        variant={variant}
        color={colorProp}
        disabled={disabled}
        onClick={() => onToggleSeat(seat)}
        sx={{
          minWidth: 44,
          width: 44,
          height: 44,
          borderRadius: 2,
          fontWeight: 900,
          ...(isTaken && !isMine
            ? {
                opacity: 0.5,
                cursor: "not-allowed",
              }
            : null),
        }}
      >
        {seat}
      </Button>
    );
  };

  // Build rows of at most 10 seats: 5 left + aisle + 5 right
  const rows = [];
  for (let i = 0; i < seats.length; i += 10) {
    rows.push(seats.slice(i, i + 10));
  }

  const renderRow = (rowSeats, rowKey) => {
    const left = rowSeats.slice(0, 5);
    const right = rowSeats.slice(5, 10);

    return (
      <Box
        key={rowKey}
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: 2,
        }}
      >
        {/* Left block (max 5) */}
        <Box sx={{ display: "flex", gap: 1, flexWrap: "nowrap" }}>{left.map(renderSeat)}</Box>

        {/* Aisle */}
        <Box sx={{ width: 28 }} />

        {/* Right block (max 5) */}
        <Box sx={{ display: "flex", gap: 1, flexWrap: "nowrap" }}>{right.map(renderSeat)}</Box>
      </Box>
    );
  };

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        gap: 1.5,
      }}
    >
      {rows.map((rowSeats, idx) => renderRow(rowSeats, `row-${idx}`))}
    </Box>
  );
}