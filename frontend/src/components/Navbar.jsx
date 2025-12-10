import React, { useState } from "react";
import { data } from "../restApi.json";
import { Link, useNavigate } from "react-router-dom";
import { GiHamburgerMenu } from "react-icons/gi";
const Navbar = () => {
  const [show, setShow] = useState(false);
  const navigate = useNavigate();

  const handleLinkClick = (link) => {
    navigate(link);
    setShow(false); // Close mobile menu when link is clicked
  };

  return (
    <>
      <nav>
        <div className="logo" onClick={() => handleLinkClick("/")} style={{ cursor: 'pointer' }}>
          SANITARY PERMIT SYSTEM
        </div>
        <div className={show ? "navLinks showmenu" : "navLinks"}>
          <div className="links">
            {data[0].navbarLinks.map((element) => (
              <Link
                to={element.link}
                key={element.id}
                onClick={() => setShow(false)}
                style={{ textDecoration: 'none', color: 'inherit' }}
              >
                {element.title}
              </Link>
            ))}
          </div>
          <Link to="/login" style={{ textDecoration: 'none', color: 'inherit', marginLeft: '1rem' }}>
            <button className="menuBtn" style={{ marginLeft: '0.5rem' }}>
              LOGIN
            </button>
          </Link>
        </div>
        <div className="hamburger" onClick={()=> setShow(!show)}>
                <GiHamburgerMenu/>
        </div>
      </nav>
    </>
  );
};

export default Navbar;
