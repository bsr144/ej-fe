import '../../../pages/auth/sent-email/sent-email.css';

const SentEmail = () => {
  return (
    <div className='row container-sent-email'>
      <div className='logo-container-sent-email'>
        <img
          className='logo-sent-email'
          src={
            new URL(
              '../../../assets/images/company-logo_2.png',
              import.meta.url
            ).href
          }
          alt='Sample Bank'
        />
      </div>
      <div className='col-4 col-xm-5 col-xs-6 col-md-6 col-sm-10 card-sent-email'>
        <img
          className='img-verification-sent-email'
          src={
            new URL('../../../assets/images/sent-email.png', import.meta.url)
              .href
          }
          alt='Verification Email'
        />
        <div className='title-sent-email'>Email Berhasil Terkirim</div>
        <span className='subtitle-sent-email'>
          Anda akan menerima tautan pemulihan kata sandi di alamat email Anda.
        </span>

        <span className='resend-label-sent-email'>Belum menerima Email?</span>
        <span className='resend-button-sent-email'>Kirim Ulang</span>
      </div>
    </div>
  );
};

export default SentEmail;
