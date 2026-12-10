import { NavLink } from "react-router-dom";
import './Button.css';

function Button({ text, onClickatribute }) {
  return (
    <>
      <button type="button" className="custom-btn" onClick={onClickatribute}>
        {text}
      </button>

      <NavLink to="/leads" className="btn-nav-link">View Leads</NavLink>
    </>
  );
}

export default Button;
