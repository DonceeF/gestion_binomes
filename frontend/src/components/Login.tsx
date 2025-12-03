import { useForm } from "react-hook-form";
import type { SubmitHandler } from "react-hook-form";
import { Link } from "react-router-dom";
import styles from "../styles/Login.module.css";

type UserInput = {
  name: string;
  passwd: string;
};

const Login = () => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<UserInput>();
  const onSubmit: SubmitHandler<UserInput> = (data) => console.log(data);

  return (
    <>
      <div className={styles.loginContainer}>
        <h1>Login</h1>
        <form onSubmit={handleSubmit(onSubmit)}>
          <label>Name</label>
          <input placeholder="Name" {...register("name", { required: true })} />

          <label>Password</label>
          <input
            placeholder="Password"
            {...register("passwd", { required: true })}
          />

          {errors.passwd && <span>This field is required</span>}

          <input type="submit" value="Log in" />
        </form>
        <Link to="/accueil">Go to Accueil</Link>
      </div>
    </>
  );
};

export default Login;
