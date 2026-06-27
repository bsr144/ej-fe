import { useNavigate, useLocation, useParams } from 'react-router-dom';

export function withRouter(Component) {
  function Wrapper(props) {
    const navigate = useNavigate();
    const location = useLocation();
    const params = useParams();
    const history = {
      push: (to, state) => navigate(to, { state }),
      replace: (to, state) => navigate(to, { replace: true, state }),
      goBack: () => navigate(-1),
      go: (n) => navigate(n),
      get location() {
        return location;
      },
    };
    return (
      <Component
        {...props}
        navigate={navigate}
        params={params}
        location={location}
        match={{ params, url: location.pathname, path: location.pathname }}
        history={history}
      />
    );
  }
  return Wrapper;
}

export default withRouter;
