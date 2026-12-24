import type { FormEvent } from 'react';

import RandomCityLink from '../../components/random-city-link/random-city-link';
import { useAppDispatch } from '../../hooks';
import { registerUser } from '../../store/action';

const REGISTER_FORM_LIMITS = {
  nameLength: { min: 1, max: 15 },
  passwordLength: { min: 6, max: 12 },
} as const;

const Register = (): JSX.Element => {
  const dispatch = useAppDispatch();
  const handleFormSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    dispatch(registerUser({
      name: String(formData.get('name') ?? '').trim(),
      email: String(formData.get('email') ?? ''),
      password: String(formData.get('password') ?? ''),
      type: formData.has('isPro') ? 'pro' : 'regular',
    }));
  };

  return (
    <main className="page__main page__main--login">
      <div className="page__login-container container">
        <section className="login">
          <h1 className="login__title">Sign up</h1>
          <form className="login__form form register-form" action="#" method="post" onSubmit={handleFormSubmit}>
            <div className="login__input-wrapper form__input-wrapper">
              <label className="visually-hidden">Name</label>
              <input
                className="login__input form__input"
                type="text"
                name="name"
                placeholder="Name"
                required
                minLength={REGISTER_FORM_LIMITS.nameLength.min}
                maxLength={REGISTER_FORM_LIMITS.nameLength.max}
              />
            </div>
            <div className="login__input-wrapper form__input-wrapper">
              <label className="visually-hidden">E-mail</label>
              <input
                className="login__input form__input"
                type="email"
                name="email"
                placeholder="Email"
                required
              />
            </div>
            <div className="login__input-wrapper form__input-wrapper">
              <label className="visually-hidden">Password</label>
              <input
                className="login__input form__input"
                type="password"
                name="password"
                placeholder="Password"
                required
                minLength={REGISTER_FORM_LIMITS.passwordLength.min}
                maxLength={REGISTER_FORM_LIMITS.passwordLength.max}
              />
            </div>
            <div className="register-form__is-pro-wrapper">
              <input
                type="checkbox"
                name="isPro"
                id="isPro"
              />
              <label htmlFor="isPro" className="register-form__is-pro-label">
          Create pro account
              </label>
            </div>
            <button
              className="login__submit form__submit button"
              type="submit"
            >
                Sign up
            </button>
          </form>
        </section>
        <RandomCityLink />
      </div>
    </main>
  );
};

export default Register;
