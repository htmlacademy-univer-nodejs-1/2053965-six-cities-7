import { Link } from 'react-router-dom';

import { AppRoute, CITIES } from '../../const';
import { useAppDispatch } from '../../hooks';
import { setCity } from '../../store/site-process/site-process';
import { getRandomElement } from '../../utils';

const RandomCityLink = (): JSX.Element => {
  const dispatch = useAppDispatch();
  const city = getRandomElement(CITIES);

  const handleClick = () => {
    dispatch(setCity(city));
  };

  return (
    <section className="locations locations--login locations--current">
      <div className="locations__item">
        <Link className="locations__item-link" onClick={handleClick} to={AppRoute.Root}>
          <span>{city}</span>
        </Link>
      </div>
    </section>
  );
};

export default RandomCityLink;
