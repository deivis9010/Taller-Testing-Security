// User Journey - Flujo completo E2E

describe('Flujo completo de usuario: Landing → Dashboard → Login', () => {
  
  beforeEach(() => {    
    cy.mockLoginApi({ success: true });
    cy.mockDashboardApi();
  });

  it('debe completar el flujo completo: navegar desde landing hasta login exitoso', () => {
    
    // ========== PASO 1: Landing Page ==========
    cy.visit('/');
    cy.url().should('eq', Cypress.config().baseUrl + '/');
    cy.get('h1').should('be.visible');
    cy.screenshot('01-landing-page');
    // ========== PASO 2: Navegar al Dashboard ==========
    cy.contains('a', /dashboard/i).click();     
    cy.url().should('include', '/dashboard');
    cy.wait(['@getAboutMe', '@getProjects']); 
    cy.contains('Test User').should('be.visible');
    cy.contains('Software Developer').should('be.visible'); 
    cy.contains('Test Project').should('be.visible');      
    cy.screenshot('02-dashboard-loaded');
    // ========== PASO 3: Navegar al Login ==========
    cy.visit('/login');    
    cy.url().should('include', '/login');        
    cy.get('input[name="email"]').should('be.visible');
    cy.get('input[name="password"]').should('be.visible');
    cy.get('input[type="submit"]').should('be.visible');
    cy.screenshot('03-login-form');   
    // ========== PASO 4: Completar el Login ==========    
    cy.fixture('users.json').then((usersData) => {
      cy.get('input[name="email"]').type(usersData.validUser.email);
      cy.get('input[name="password"]').type(usersData.validUser.password);
    });        
    cy.get('input[type="submit"]').click();   
    cy.wait('@loginSuccess').its('response.statusCode').should('eq', 200);
    cy.checkAuth();
    cy.url().should('include', '/admin');
    cy.screenshot('04-login-success');     
    // ========== PASO 5: Verificar estado final ==========    
    cy.get('input[name="title"]').should('be.visible');
    cy.get('input[name="description"]').should('be.visible');
    cy.get('input[type="submit"]').should('be.visible');
    cy.screenshot('05-journey-complete');
  });

  
  
});
