import { saveContact } from '@/api/anonymous'

const form = $('#contactForm')

form.validator().on('submit', function (f) {
  if (f.isDefaultPrevented()) {
    b()
    e(false, '')
  } else {
    f.preventDefault()
    d()
  }
})

async function d() {
  const i = $('#name').val()
  const f = $('#email').val()
  const h = $('#msg_subject').val()
  const j = $('#phone_number').val()
  const g = $('#message').val()

  const entity = {
    id: null,
    name: i,
    phone: j,
    organize: f,
    demand: g,
    nickName: h
  }

  const res = await saveContact(entity)
  if (res.code === 0) {
    c()
  } else {
    b()
    e(false, res.message)
  }
}

function c() {
  form[0].reset()
  e(true, '提交成功，后面我们会安排专人联系您!')
}

function b() {
  form
    .removeClass()
    .addClass('shake animated')
    .one('webkitAnimationEnd mozAnimationEnd MSAnimationEnd oanimationend animationend', function () {
      $(this).removeClass()
    })
}

function e(h, f) {
  let msg
  if (h) {
    msg = 'h4 tada animated text-success'
  } else {
    msg = 'h4 text-danger'
  }
  $('#msgSubmit').removeClass().addClass(msg).text(f)
}
