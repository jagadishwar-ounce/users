import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import "./root.css";

const stateDistrictData = {
  Telangana: [
    "Hyderabad",
    "Rangareddy",
    "Medchal-Malkajgiri",
    "Warangal",
    "Karimnagar",
    "Nizamabad",
    "Khammam",
  ],
  "Andhra Pradesh": [
    "Visakhapatnam",
    "Vijayawada",
    "Guntur",
    "Tirupati",
    "Kurnool",
    "Nellore",
    "Kakinada",
  ],
  Karnataka: [
    "Bengaluru Urban",
    "Mysuru",
    "Mangaluru",
    "Hubballi-Dharwad",
    "Belagavi",
  ],
  "Tamil Nadu": [
    "Chennai",
    "Coimbatore",
    "Madurai",
    "Tiruchirappalli",
    "Salem",
    "Vellore",
  ],
  Maharashtra: ["Mumbai", "Pune", "Nagpur", "Thane", "Nashik", "Aurangabad"],
};

export default function UserForm({ users, saveUser, toastId }) {
  const navigate = useNavigate();
  const { id } = useParams();
  const editId = Boolean(id);

  const existingUser = users.find((user) => {
    return String(user.id) === id;
  });

  const [userProp, setUserProp] = useState({
    firstname: "",
    email: "",
    phone: "",
    state: "",
    district: "",
    address: "",
  });

  const [firstNameError, setFirstNameError] = useState(false);
  const [emailError, setEmailError] = useState(false);
  const [phoneError, setPhoneError] = useState(false);
  const [stateError, setStateError] = useState(false);
  const [districtError, setDistrictError] = useState(false);

  const uNameRef = useRef();
  const emailRef = useRef();
  const phoneRef = useRef();
  const stateRef = useRef();
  const districtRef = useRef();

  //!-----------------------------------------------------------------------------------------------

  const handleChange = (e) => {
    if (e.target.name === "firstname" && firstNameError) {
      setFirstNameError(false);
    }

    if (e.target.name === "email" && emailError) {
      setEmailError(false);
    }

    if (e.target.name === "phone" && phoneError) {
      setPhoneError(false);
    }

    if (e.target.name === "state") {
      if (stateError) {
        setStateError(false);
      }
      setUserProp({
        ...userProp,
        state: e.target.value,
        district: "",
        address: "",
      });
      return;
    }

    if (e.target.name === "district") {
      if (districtError) {
        setDistrictError(false);
      }
      setUserProp({
        ...userProp,
        district: e.target.value,
        address: e.target.value ? `${e.target.value}, ${userProp.state}` : "",
      });
      return;
    }

    setUserProp({
      ...userProp,
      [e.target.name]: e.target.value,
    });
  };

  useEffect(() => {
    if (editId && existingUser) {
      const [savedDistrict = "", savedState = ""] = (
        existingUser.address.city || ""
      ).split(", ");
      setUserProp({
        firstname: existingUser.name.firstname,
        email: existingUser.email,
        phone: existingUser.phone,
        state: stateDistrictData[savedState] ? savedState : "",
        district: savedDistrict,
        address: existingUser.address.city,
      });
    } else {
      setUserProp({
        firstname: "",
        email: "",
        phone: "",
        state: "",
        district: "",
        address: "",
      });
    }
  }, [editId, existingUser]);

  //!----------------------------------------------------------------------------------------------

  const handleSubmit = (e) => {
    e.preventDefault();

    const phoneRegex = /^(\+91|)?[6-9][0-9]{9}$/;

    const isNameEmpty = userProp.firstname === "";
    const isEmailEmpty = userProp.email === "";
    const isPhoneEmpty = userProp.phone === "";
    const isStateEmpty = userProp.state === "";
    const isDistrictEmpty = userProp.district === "";

    const isNameInvalid = isNameEmpty || /[0-9]/.test(userProp.firstname);
    const isEmailInvalid =
      isEmailEmpty || !userProp.email.includes("@gmail.com");
    const isPhoneInvalid = isPhoneEmpty || !phoneRegex.test(userProp.phone);
    const isStateInvalid = isStateEmpty;
    const isDistrictInvalid = isDistrictEmpty;

    setFirstNameError(isNameInvalid);
    setEmailError(isEmailInvalid);
    setPhoneError(isPhoneInvalid);
    setStateError(isStateInvalid);
    setDistrictError(isDistrictInvalid);

    if (isNameInvalid) {
      uNameRef.current.focus();
    } else if (isEmailInvalid) {
      emailRef.current.focus();
    } else if (isPhoneInvalid) {
      phoneRef.current.focus();
    } else if (isStateInvalid) {
      stateRef.current.focus();
    } else if (isDistrictInvalid) {
      districtRef.current.focus();
    }

    if (
      isNameEmpty ||
      isEmailEmpty ||
      isPhoneEmpty ||
      isStateEmpty ||
      isDistrictEmpty
    ) {
      toast.warn("Please fill out all fields before saving", {
        containerId: toastId,
      });
      return;
    }

    if (isNameInvalid) {
      toast.error("Name should not contain numbers", { containerId: toastId });
      return;
    }

    if (isEmailInvalid) {
      toast.error("Email format is incorrect", { containerId: toastId });
      return;
    }

    if (isPhoneInvalid) {
      toast.error("Please enter a valid 10-digit Indian mobile number", {
        containerId: toastId,
      });
      return;
    }

    const success = saveUser(userProp, editId ? existingUser?.id : null);

    if (success) {
      navigate("/");
    }
  };

  return (
    <>
      <div className="userFields">
        <h3>Enter User Details...</h3>
        <form onSubmit={handleSubmit}>
          <input
            ref={uNameRef}
            className={firstNameError ? "inputError" : ""}
            type="text"
            name="firstname"
            placeholder="Name"
            onChange={handleChange}
            value={userProp.firstname}
          />
          <br />
          <br />

          <input
            ref={emailRef}
            type="text"
            className={emailError ? "inputError" : ""}
            name="email"
            placeholder="Email"
            onChange={handleChange}
            value={userProp.email}
          />
          <br />
          <br />

          <input
            type="tel"
            ref={phoneRef}
            className={phoneError ? "inputError" : ""}
            name="phone"
            placeholder="+91"
            onChange={handleChange}
            value={userProp.phone}
          />
          <br />
          <br />

          <select
            ref={stateRef}
            className={stateError ? "inputError" : ""}
            name="state"
            onChange={handleChange}
            value={userProp.state}
          >
            <option value="">Select State</option>
            {Object.keys(stateDistrictData).map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
          <br />
          <br />

          <select
            ref={districtRef}
            className={districtError ? "inputError" : ""}
            name="district"
            onChange={handleChange}
            value={userProp.district}
            disabled={!userProp.state}
          >
            <option value="">Select District</option>
            {(stateDistrictData[userProp.state] || []).map((dist) => (
              <option key={dist} value={dist}>
                {dist}
              </option>
            ))}
          </select>
          <br />
          <br />

          <button type="submit">{editId ? "Update" : "Save"}</button>
          <button type="button" onClick={() => navigate("/")}>
            Cancel
          </button>
        </form>
      </div>
    </>
  );
}
