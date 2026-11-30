import { Navigate } from "react-router-dom";

// Old or mistyped links return to the only entry point of the static demo.
const NotFound = () => <Navigate to="/" replace />;

export default NotFound;
