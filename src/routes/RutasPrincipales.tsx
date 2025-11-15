import { Routes, Route } from "react-router-dom";
import { Control } from "../Controles/Control";

export const RutasPrincipales = () => {

  const appStyle = {

  };

  return (
    <div style={appStyle}>
      <Routes>
        <Route path="/control" element={<Control />} />
      </Routes>
    </div>
  );
};
