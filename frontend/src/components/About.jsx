import React from "react";
import { Link } from "react-router-dom";
import { HiOutlineArrowRight } from "react-icons/hi";

const About = () => {
  return (
    <>
      <section className="about" id="about">
        <div className="container">
          <div className="banner">
            <div className="top">
              <h1 className="heading">ABOUT US</h1>
              <p>Ensuring public health and safety through proper sanitation.</p>
            </div>
            <p className="mid">
              Welcome to the Sanitary Permit System, your trusted partner in maintaining public health and safety standards. We are dedicated to ensuring that all establishments comply with sanitary regulations through a streamlined permit application process. Our system facilitates easy appointment scheduling for sanitary permit applications, inspections, and renewals. Whether you're operating a food establishment, managing waste systems, or running a health facility, we're here to help you navigate the permit process efficiently. Our commitment is to protect public health while supporting businesses in maintaining the highest standards of cleanliness and safety."
            </p>
            <Link to={"/services"}>
              Our Services{" "}
              <span>
                <HiOutlineArrowRight />
              </span>
            </Link>
          </div>
          <div className="banner">
            <img src="about.png" alt="about" />
          </div>
        </div>
      </section>
    </>
  );
};

export default About;
