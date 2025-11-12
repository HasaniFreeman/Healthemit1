<<<<<<< HEAD
/**
 * Footer Component
 * 
 * Displays the footer with project title, team member names, and project description.
 * This is a static presentational component with no props or state.
 * 
 * @component
 * @returns {JSX.Element} Footer with project information and credits
 * 
 * @example
 * return (
 *   <Footer />
 * )
 */
=======
>>>>>>> 9605ae27eb5905082af7ddac0c583c6fabbe7a3c
function Footer() {
  return (
    <footer className="footer">
      <div className="footer-content">
        <p className="footer-title">HealthEmit</p>
        <p className="team-names">
          Created by: Byron Yang, Radin Democri, Hasani Freeman
        </p>
        <p className="footer-note">
          Data visualization project exploring environmental and health 
          outcomes - 2025
        </p>
      </div>
    </footer>
  );
}

export default Footer;