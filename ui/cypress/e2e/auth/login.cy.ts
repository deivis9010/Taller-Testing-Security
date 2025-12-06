// Login tests

describe('Pruebas en login', () => {
  
  beforeEach(() => {
    cy.visit('/login');
  });


  describe('Validación de campos vacíos:', () => {
    
    it('debe mostrar mensaje de error', () => {  
      cy.get('input[type="submit"]').click();
      cy.get('[data-testid="error-message"]').should('be.visible');      
      cy.url().should('include', '/login');
      cy.screenshot('login-campos-vacios');
    });
  });

  describe('Login exitoso con mock:', () => {
    
    it('debe loguearse de forma exitosa', () => {  
      
      cy.fixture('users.json').then((usersData) => {
        cy.mockLoginApi({ success: true });      
        cy.get('input[name="email"]').type(usersData.validUser.email);
        cy.get('input[name="password"]').type(usersData.validUser.password); 
        cy.get('input[type="submit"]').click();   
      });         
      cy.wait('@loginSuccess');
      cy.url().should('include', '/admin');
      cy.screenshot('login-exitoso');
    });
  });

  
  describe('Login fallido:', () => {
    
    it('debe mostrar error con credenciales inválidas', () => {  
      
      cy.fixture('users.json').then((usersData) => {
        cy.mockLoginApi({ success: false });      
        cy.get('input[name="email"]').type(usersData.invalidUser.email);
        cy.get('input[name="password"]').type(usersData.invalidUser.password); 
        cy.get('input[type="submit"]').click();   
      });         
      cy.wait('@loginError');
      cy.url().should('include', '/login');
      cy.screenshot('login-error');
    });
  });

   describe('Estado de loading:', () => {
    
    it('debe mostrar el loader durante el login', () => {  
      
      cy.fixture('users.json').then((usersData) => {
        cy.mockLoginApi({ success: true, delay: 1000 });      
        cy.get('input[name="email"]').type(usersData.validUser.email);
        cy.get('input[name="password"]').type(usersData.validUser.password); 
        cy.get('input[type="submit"]').click();   
      }); 
      cy.get('[data-testid="loader"]').should('be.visible');      
      cy.wait('@loginSuccess');
      cy.get('[data-testid="loader"]').should('not.exist');
      cy.url().should('include', '/admin');
      cy.screenshot('login-loading');
    });
  });

   describe('Navegación con teclado', () => {
    
    it('debe permitir navegar con teclado en login', () => {
      cy.fixture('users.json').then((usersData) => {
        cy.mockLoginApi({ success: true });
        cy.get('input[name="email"]').focus().type(usersData.validUser.email);
        cy.get('input[name="password"]').focus().type(usersData.validUser.password);
        
        cy.get('input[name="password"]').type('{enter}');
        
       
        cy.wait('@loginSuccess');
        cy.url().should('include', '/admin');
        cy.screenshot('login-keyboard-navigation');
      });
    });
  });

  describe('Verificación de Request Body', () => {
    
    it('debe enviar credenciales correctamente en el body', () => {
      const validJwtToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJfaWQiOiI1MDdmMWY3N2JjZjg2Y2Q3OTk0MzkwMTEiLCJlbWFpbCI6InRlc3RAZXhhbXBsZS5jb20iLCJpYXQiOjE3MDAwMDAwMDAsImV4cCI6MTkwMDAwMDAwMH0.Qs8nKjZ7GJXK7YjA_rOqwM7hK5dYWLNg8c3d_mLc8Z0';
      
      cy.fixture('users.json').then((usersData) => {       
        cy.intercept('POST', '**/auth/login', (req) => {
          
          expect(req.body).to.include('email=');
          expect(req.body).to.include('password=');  
          const encodedEmail = encodeURIComponent(usersData.validUser.email);
          expect(req.body).to.contain(encodedEmail);
          expect(req.body).to.contain(usersData.validUser.password);          
          req.reply({ 
            statusCode: 200, 
            body: { token: validJwtToken } 
          });
        }).as('loginRequest');
                
        cy.get('input[name="email"]').type(usersData.validUser.email);
        cy.get('input[name="password"]').type(usersData.validUser.password);
        cy.get('input[type="submit"]').click();        
        
        cy.wait('@loginRequest').its('response.statusCode').should('eq', 200);       
        cy.url().should('include', '/admin');
        cy.checkAuth();
        cy.screenshot('login-request-body-verified');
      });
    });
  });


  
 
});