package fl.ik
{
   import flash.display.Graphics;
   import flash.geom.Point;
   
   public class IKBone
   {
      
      private var m_headJoint:IKJoint = null;
      
      private var m_tailJoint:IKJoint = null;
      
      private var m_name:String = null;
      
      public function IKBone(param1:IKJoint, param2:IKJoint)
      {
         super();
         this.m_headJoint = param1;
         this.m_tailJoint = param2;
      }
      
      internal function getHeadJoint() : IKJoint
      {
         return this.m_headJoint;
      }
      
      public function get headJoint() : IKJoint
      {
         return this.getHeadJoint();
      }
      
      internal function getTailJoint() : IKJoint
      {
         return this.m_tailJoint;
      }
      
      public function get tailJoint() : IKJoint
      {
         return this.getTailJoint();
      }
      
      internal function setHeadJoint(param1:IKJoint) : void
      {
         this.m_headJoint = param1;
      }
      
      internal function setTailJoint(param1:IKJoint) : void
      {
         this.m_tailJoint = param1;
      }
      
      internal function getName() : String
      {
         return this.m_name;
      }
      
      public function get name() : String
      {
         return this.getName();
      }
      
      internal function setName(param1:String) : void
      {
         this.m_name = param1;
      }
      
      public function set name(param1:String) : void
      {
         this.setName(param1);
      }
      
      internal function draw(param1:Graphics) : void
      {
         var _loc2_:Point = null;
         var _loc3_:Point = null;
         if(this.getHeadJoint() != null && this.getTailJoint() != null)
         {
            _loc2_ = this.getHeadJoint().getPos();
            _loc3_ = this.getTailJoint().getPos();
            param1.moveTo(_loc2_.x,_loc2_.y);
            param1.lineTo(_loc3_.x,_loc3_.y);
         }
      }
      
      internal function print() : void
      {
         IKUtils.print("bone name: " + this.getName());
         if(this.m_headJoint != null)
         {
            IKUtils.print("head node: " + this.m_headJoint.getName() + ", pos: " + this.m_headJoint.getPos().toString());
         }
         else
         {
            IKUtils.print("bone has no head node");
         }
         if(this.m_tailJoint != null)
         {
            IKUtils.print("tail node: " + this.m_tailJoint.getName() + ", pos: " + this.m_tailJoint.getPos().toString());
         }
         else
         {
            IKUtils.print("bone has no tail node");
         }
      }
   }
}

